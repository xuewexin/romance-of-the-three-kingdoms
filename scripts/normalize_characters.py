#!/usr/bin/env python3
"""
scripts/normalize_characters.py
1. Removes dark border backgrounds from all opaque character and enemy images (transparent alpha).
2. Normalizes ALL characters in public/assets/characters/ to natively face RIGHT.
   - For Guan Yu: flips idle/attack/crit/ultimate/defeat so all 7 poses face RIGHT.
   - For other characters facing left: flips all poses to face RIGHT.
3. Cleans up edge fringe.
"""

import os
import sys
from collections import deque
import numpy as np
from PIL import Image, ImageOps

def make_transparent(img, luma_thresh=42, color_dist_thresh=32):
    """
    BFS flood fill from border pixels to remove solid dark studio/black backgrounds.
    """
    img_rgba = img.convert('RGBA')
    arr = np.array(img_rgba, dtype=np.uint8)
    h, w, _ = arr.shape
    
    # Check if already transparent (>20% transparent pixels)
    alpha = arr[:, :, 3]
    if np.sum(alpha == 0) > 0.20 * (h * w):
        return img_rgba
    
    # Sample border pixels (top, bottom, left, right)
    border_pixels = np.concatenate([
        arr[0, :, :3], arr[-1, :, :3], arr[:, 0, :3], arr[:, -1, :3]
    ])
    bg_median = np.median(border_pixels, axis=0)
    
    visited = np.zeros((h, w), dtype=bool)
    alpha_mask = np.zeros((h, w), dtype=bool)
    queue = deque()
    
    for x in range(w):
        queue.append((0, x))
        queue.append((h - 1, x))
        visited[0, x] = True
        visited[h - 1, x] = True
    for y in range(h):
        queue.append((y, 0))
        queue.append((y, w - 1))
        visited[y, 0] = True
        visited[y, w - 1] = True
        
    directions = [(-1, 0), (1, 0), (0, -1), (0, 1)]
    
    while queue:
        cy, cx = queue.popleft()
        r, g, b = int(arr[cy, cx, 0]), int(arr[cy, cx, 1]), int(arr[cy, cx, 2])
        luma = 0.299 * r + 0.587 * g + 0.114 * b
        dist = np.sqrt((r - bg_median[0])**2 + (g - bg_median[1])**2 + (b - bg_median[2])**2)
        
        # Stop BFS if pixel is significantly brighter than border or distinct color
        if luma < luma_thresh or dist < color_dist_thresh:
            alpha_mask[cy, cx] = True
            for dy, dx in directions:
                ny, nx = cy + dy, cx + dx
                if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx]:
                    visited[ny, nx] = True
                    queue.append((ny, nx))
                    
    arr[alpha_mask, 3] = 0
    return Image.fromarray(arr, mode='RGBA')

def detect_facing(img_rgba):
    """
    Detects whether the character is facing RIGHT or LEFT based on upper body / head mass.
    """
    arr = np.array(img_rgba)
    h, w, _ = arr.shape
    upper = arr[int(h * 0.12):int(h * 0.45), :, :]
    mask = upper[:, :, 3] > 30
    y, x = np.where(mask)
    if len(x) == 0:
        return 'UNKNOWN'
    mid = w / 2.0
    return 'RIGHT' if x.mean() > mid else 'LEFT'

def load_image_safely(fpath):
    with Image.open(fpath) as img:
        return img.copy()

def process_all_characters():
    base_chars = 'public/assets/characters'
    
    # 1. Process Guan Yu specifically (has mixed poses)
    gy_dir = os.path.join(base_chars, 'guanyu')
    if os.path.exists(gy_dir):
        print(f"[*] Normalizing Guan Yu poses in {gy_dir}...")
        # idle, attack, crit, ultimate, defeat face left -> flip to right
        # defend, victory face right -> keep right
        poses_to_flip = ['idle.png', 'attack.png', 'crit.png', 'ultimate.png', 'defeat.png']
        for fname in os.listdir(gy_dir):
            if fname.endswith('.png') and not fname.startswith('spritesheet'):
                fpath = os.path.join(gy_dir, fname)
                img = load_image_safely(fpath)
                trans_img = make_transparent(img)
                # Check if already facing right
                facing = detect_facing(trans_img)
                if facing == 'LEFT':
                    trans_img = ImageOps.mirror(trans_img)
                    print(f"  -> Guan Yu: {fname} flipped to face RIGHT")
                else:
                    print(f"  -> Guan Yu: {fname} already faces RIGHT")
                trans_img.save(fpath, 'PNG')
                
    # 2. Process all other characters
    for cname in sorted(os.listdir(base_chars)):
        cdir = os.path.join(base_chars, cname)
        if not os.path.isdir(cdir) or cname == 'guanyu' or cname == 'sample':
            continue
            
        idle_path = os.path.join(cdir, 'idle.png')
        if not os.path.exists(idle_path):
            continue
            
        # First ensure idle is transparent to check facing
        idle_img = make_transparent(load_image_safely(idle_path))
        facing = detect_facing(idle_img)
        needs_flip = (facing == 'LEFT')
        
        print(f"[*] Character '{cname}': detected facing {facing} (needs_flip={needs_flip})")
        
        for fname in os.listdir(cdir):
            if fname.endswith('.png') and not fname.startswith('spritesheet'):
                fpath = os.path.join(cdir, fname)
                img = load_image_safely(fpath)
                trans_img = make_transparent(img)
                if needs_flip:
                    trans_img = ImageOps.mirror(trans_img)
                trans_img.save(fpath, 'PNG')
                
    # 3. Process enemies
    base_enemies = 'public/assets/enemies'
    if os.path.exists(base_enemies):
        for ename in os.listdir(base_enemies):
            edir = os.path.join(base_enemies, ename)
            if os.path.isdir(edir):
                print(f"[*] Processing enemy folder: {ename}")
                for fname in os.listdir(edir):
                    if fname.endswith('.png') and not fname.startswith('spritesheet'):
                        fpath = os.path.join(edir, fname)
                        img = load_image_safely(fpath)
                        trans_img = make_transparent(img)
                        # Enemies will be mirrored in CSS with scaleX(-1), so make them face RIGHT on disk as well!
                        facing = detect_facing(trans_img)
                        if facing == 'LEFT':
                            trans_img = ImageOps.mirror(trans_img)
                        trans_img.save(fpath, 'PNG')

    print("[✓] Character normalization completed successfully!")

if __name__ == '__main__':
    process_all_characters()
