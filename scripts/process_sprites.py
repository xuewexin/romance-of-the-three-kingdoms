#!/usr/bin/env python3
"""
scripts/process_sprites.py
Automated Python pipeline for Three Kingdoms Spire:
1. Border Flood-Fill Chroma Removal (Safe for Guan Yu's green robe)
2. 5-Pose Horizontal Segmentation (Density projection)
3. Strict Foot Pivot Alignment on 512x512 RGBA canvas (bottom anchored at y=480, x=256)
4. Saves {idle, attack, defend, victory, defeat, crit, ultimate}.png
"""

import sys
import os
import argparse
from collections import deque
import numpy as np
from PIL import Image

def is_chroma_green(r, g, b):
    """
    Strict pure chroma-green check (#00FF00):
    Requires high green intensity (g >= 145) and strong green dominance (g - max(r, b) >= 60)
    so dark emerald robes and gold/green armor details are NEVER eroded.
    """
    r_i, g_i, b_i = int(r), int(g), int(b)
    if g_i < 145:
        return False
    if (g_i - max(r_i, b_i)) < 60:
        return False

    rf, gf, bf = r_i / 255.0, g_i / 255.0, b_i / 255.0
    cmax = max(rf, gf, bf)
    cmin = min(rf, gf, bf)
    delta = cmax - cmin
    if cmax == 0 or delta == 0:
        return False
    s = delta / cmax
    if s < 0.45:
        return False

    if cmax == gf:
        h = 60.0 * (((bf - rf) / delta) + 2.0)
    elif cmax == rf:
        h = 60.0 * (((gf - bf) / delta) % 6.0)
    else:
        h = 60.0 * (((rf - gf) / delta) + 4.0)
    if h < 0:
        h += 360.0

    return 90.0 <= h <= 150.0

def border_flood_fill_chroma_key(img_path):
    """
    BFS flood-fill starting ONLY from image borders to remove chroma green.
    Preserves Guan Yu's internal emerald green robes!
    """
    img = Image.open(img_path).convert('RGBA')
    arr = np.array(img)
    height, width, _ = arr.shape

    # Boolean mask: True = transparent
    alpha_mask = np.zeros((height, width), dtype=bool)
    visited = np.zeros((height, width), dtype=bool)
    queue = deque()

    # Seed all 4 border pixels
    for x in range(width):
        queue.append((0, x))
        queue.append((height - 1, x))
        visited[0, x] = True
        visited[height - 1, x] = True

    for y in range(height):
        queue.append((y, 0))
        queue.append((y, width - 1))
        visited[y, 0] = True
        visited[y, width - 1] = True

    # 4-connected BFS
    directions = [(-1, 0), (1, 0), (0, -1), (0, 1)]

    while queue:
        cy, cx = queue.popleft()
        r, g, b, a = arr[cy, cx]

        if is_chroma_green(r, g, b):
            alpha_mask[cy, cx] = True

            for dy, dx in directions:
                ny, nx = cy + dy, cx + dx
                if 0 <= ny < height and 0 <= nx < width and not visited[ny, nx]:
                    visited[ny, nx] = True
                    queue.append((ny, nx))

    # Also remove any enclosed ultra-pure neon chroma-green pockets (e.g. between raised arms & weapon)
    r_ch = arr[:, :, 0].astype(np.int16)
    g_ch = arr[:, :, 1].astype(np.int16)
    b_ch = arr[:, :, 2].astype(np.int16)
    pure_neon_green = (g_ch > 185) & ((g_ch - np.maximum(r_ch, b_ch)) > 95)
    alpha_mask = alpha_mask | pure_neon_green

    # Apply alpha mask
    arr[alpha_mask, 3] = 0

    # 1-pixel edge despill: soften greenish fringe on character boundary
    edge_y, edge_x = np.where(~alpha_mask)
    for y, x in zip(edge_y, edge_x):
        # Check if adjacent to transparent background
        has_trans_neighbor = False
        for dy, dx in directions:
            ny, nx = y + dy, x + dx
            if 0 <= ny < height and 0 <= nx < width and alpha_mask[ny, nx]:
                has_trans_neighbor = True
                break
        if has_trans_neighbor:
            r, g, b, a = arr[y, x]
            if g > max(r, b):
                # Despill green down to max(r, b)
                arr[y, x, 1] = int((int(r) + int(b)) / 2)

    return Image.fromarray(arr, mode='RGBA')

def segment_5_poses(img_rgba):
    """
    Detects 5 poses horizontally by finding 4 density valleys.
    Falls back to 5 equal columns if valleys are unclear.
    """
    arr = np.array(img_rgba)
    height, width, _ = arr.shape
    alpha = arr[:, :, 3]

    # Non-transparent pixel density projection on X axis
    density = np.sum(alpha > 20, axis=0)

    # Divide into 5 approximate zones
    zone_w = width // 5
    split_x = []

    for k in range(1, 5):
        # Search valley around expected boundary k * zone_w
        search_start = max(0, int((k - 0.35) * zone_w))
        search_end = min(width, int((k + 0.35) * zone_w))
        sub_density = density[search_start:search_end]
        if len(sub_density) > 0:
            min_idx = search_start + int(np.argmin(sub_density))
            split_x.append(min_idx)
        else:
            split_x.append(k * zone_w)

    x_bounds = [0] + split_x + [width]
    poses = []

    for i in range(5):
        x0, x1 = x_bounds[i], x_bounds[i + 1]
        pose_crop = img_rgba.crop((x0, 0, x1, height))
        poses.append(pose_crop)

    return poses

def align_and_anchor_poses(poses, target_size=(512, 512), anchor_y=480, anchor_x=256):
    """
    Computes ONE shared scale factor from pose 0 (idle) so character size NEVER jumps.
    Tightly trims and anchors bottom-most opaque pixel to y=480, horizontal center to x=256.
    """
    # Find bounding box for each pose
    bboxes = []
    trimmed_poses = []

    for p in poses:
        arr = np.array(p)
        non_zero_y, non_zero_x = np.where(arr[:, :, 3] > 10)
        if len(non_zero_y) == 0:
            # Empty fallback
            trimmed_poses.append(p)
            bboxes.append((0, 0, p.width, p.height))
        else:
            y_min, y_max = non_zero_y.min(), non_zero_y.max()
            x_min, x_max = non_zero_x.min(), non_zero_x.max()
            trimmed = p.crop((x_min, y_min, x_max + 1, y_max + 1))
            trimmed_poses.append(trimmed)
            bboxes.append((x_min, y_min, x_max - x_min + 1, y_max - y_min + 1))

    # Shared scale factor based on pose 0 (idle)
    idle_h = bboxes[0][3] if bboxes[0][3] > 0 else 400
    scale = 400.0 / idle_h
    # Cap if idle width exceeds 470
    if bboxes[0][2] * scale > 470:
        scale = 470.0 / bboxes[0][2]

    final_frames = []

    for trimmed in trimmed_poses:
        new_w = max(1, int(round(trimmed.width * scale)))
        new_h = max(1, int(round(trimmed.height * scale)))
        resized = trimmed.resize((new_w, new_h), Image.Resampling.LANCZOS)

        canvas = Image.new('RGBA', target_size, (0, 0, 0, 0))
        # Anchor bottom at y=anchor_y, center at x=anchor_x
        paste_x = anchor_x - (new_w // 2)
        paste_y = anchor_y - new_h

        # Clip if out of canvas bounds
        canvas.paste(resized, (paste_x, paste_y), resized)
        final_frames.append(canvas)

    return final_frames

def process_character_sheet(sheet_path, output_dir):
    """
    Full pipeline: sheet_path -> 5 clean aligned PNGs + crit/ultimate copies in output_dir.
    """
    os.makedirs(output_dir, exist_ok=True)
    print(f"[*] Removing chroma-green from: {sheet_path}")
    transparent_sheet = border_flood_fill_chroma_key(sheet_path)

    # Save transparent full sheet for debugging
    debug_trans_path = os.path.splitext(sheet_path)[0] + "_transparent.png"
    transparent_sheet.save(debug_trans_path, "PNG")
    print(f"[+] Saved transparent sheet: {debug_trans_path}")

    print("[*] Segmenting into 5 poses...")
    poses = segment_5_poses(transparent_sheet)

    print("[*] Normalizing scale & foot-pivot anchoring (y=480, x=256)...")
    final_frames = align_and_anchor_poses(poses)

    pose_names = ['idle', 'attack', 'defend', 'victory', 'defeat']
    for name, frame in zip(pose_names, final_frames):
        out_path = os.path.join(output_dir, f"{name}.png")
        frame.save(out_path, "PNG")
        print(f"  -> Saved pose: {out_path}")

    # Task 2.1: Map crit and ultimate to reuse attack.png
    attack_path = os.path.join(output_dir, "attack.png")
    crit_path = os.path.join(output_dir, "crit.png")
    ultimate_path = os.path.join(output_dir, "ultimate.png")

    if os.path.exists(attack_path):
        import shutil
        shutil.copyfile(attack_path, crit_path)
        shutil.copyfile(attack_path, ultimate_path)
        print(f"  -> Reused attack for crit: {crit_path}")
        print(f"  -> Reused attack for ultimate: {ultimate_path}")

    print(f"[✓] Successfully generated all poses in: {output_dir}")

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description="Three Kingdoms Sprite Sheet Slicer")
    parser.add_argument("sheet", help="Path to input 16:9 sprite sheet image")
    parser.add_argument("output", help="Output directory for character poses")
    args = parser.parse_args()

    process_character_sheet(args.sheet, args.output)
