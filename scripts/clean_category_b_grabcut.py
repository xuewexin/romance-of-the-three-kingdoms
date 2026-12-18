import os
import cv2
import numpy as np
from PIL import Image, ImageOps

def remove_dark_studio_bg_grabcut(img_pil):
    arr_rgb = np.array(img_pil.convert('RGB'))
    h, w, _ = arr_rgb.shape
    
    # Initialize mask: probable foreground everywhere
    mask = np.full((h, w), cv2.GC_PR_FGD, dtype=np.uint8)
    
    # Definite background: outer 8px border where pixels are dark
    luma = 0.299 * arr_rgb[:, :, 0] + 0.587 * arr_rgb[:, :, 1] + 0.114 * arr_rgb[:, :, 2]
    border = np.zeros((h, w), dtype=bool)
    border[:10, :] = True
    border[-10:, :] = True
    border[:, :10] = True
    border[:, -10:] = True
    
    # Mark dark border pixels as definite background
    mask[border & (luma < 55)] = cv2.GC_BGD
    
    # Mark very dark low-saturation areas connected to border as probable background
    # Use floodFill from (0,0) on luma < 40
    dark_bin = (luma < 38).astype(np.uint8)
    ff_mask = np.zeros((h + 2, w + 2), dtype=np.uint8)
    cv2.floodFill(dark_bin, ff_mask, (0, 0), 2)
    cv2.floodFill(dark_bin, ff_mask, (w - 1, 0), 2)
    mask[dark_bin == 2] = cv2.GC_PR_BGD
    mask[border & (dark_bin == 2)] = cv2.GC_BGD
    
    # Protect center torso/head region as probable foreground
    mask[int(h*0.15):int(h*0.85), int(w*0.28):int(w*0.72)] = np.where(
        mask[int(h*0.15):int(h*0.85), int(w*0.28):int(w*0.72)] == cv2.GC_BGD,
        cv2.GC_PR_BGD,
        cv2.GC_PR_FGD
    )
    
    bgdModel = np.zeros((1, 65), np.float64)
    fgdModel = np.zeros((1, 65), np.float64)
    
    cv2.grabCut(arr_rgb, mask, None, bgdModel, fgdModel, 5, cv2.GC_INIT_WITH_MASK)
    
    fg_mask = np.where((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)
    # Smooth edges slightly
    fg_mask = cv2.GaussianBlur(fg_mask, (3, 3), 0)
    
    rgba = np.dstack([arr_rgb, fg_mask])
    return Image.fromarray(rgba, mode='RGBA')

base = 'public/assets/characters'
cat_b = ['guo_jia', 'lu_meng', 'lu_xun', 'sun_ce', 'taishi_ci', 'xu_huang', 'zhen_ji', 'zhou_yu']
must_mirror_to_right = {'guo_jia', 'lu_meng', 'lu_xun', 'sun_ce', 'xu_huang', 'zhen_ji', 'zhou_yu', 'yuan_shao', 'yuan_shu'}

for c in cat_b:
    cdir = os.path.join(base, c)
    print(f'[*] GrabCut dark bg removal for {c}...')
    for fname in os.listdir(cdir):
        if not fname.endswith('.png') or fname.startswith('spritesheet'):
            continue
        fpath = os.path.join(cdir, fname)
        with Image.open(fpath) as im:
            im_rgba = im.convert('RGBA')
        arr = np.array(im_rgba)
        trans_pct = np.sum(arr[:, :, 3] == 0) / (arr.shape[0] * arr.shape[1])
        if trans_pct < 0.20:
            out_im = remove_dark_studio_bg_grabcut(im_rgba)
        else:
            out_im = im_rgba
        if c in must_mirror_to_right:
            out_im = ImageOps.mirror(out_im)
        out_im.save(fpath, 'PNG')
    print(f'  -> Finished {c}')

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

print('[✓] GrabCut Category A & B cleanup done!')
