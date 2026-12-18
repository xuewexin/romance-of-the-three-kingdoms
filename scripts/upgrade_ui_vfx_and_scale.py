#!/usr/bin/env python3
"""
scripts/upgrade_ui_vfx_and_scale.py
1. Re-normalizes all characters in 三国游戏整合素材库 using CORE BODY HEIGHT
   (ignoring wide horizontal spears/capes & faint bottom ground shadows) so every
   character has uniform stature on the battlefield!
2. Replaces map backgrounds (bg_map_act1..4.jpg).
3. Slices ornate card frames from 【UI_-_暗黑国风卡牌边框】 & Three_kingdoms_game_UI_elements,
   and wires sys_*_round icons into btn_draw_pile / btn_discard_pile / btn_exhaust_pile / btn_compendium.
4. Converts new black-bg VFX sheets to glowing luma-alpha PNGs / JPGs in public/assets/vfx/.
"""

import os
import shutil
import cv2
import numpy as np
from PIL import Image

from import_asset_library import (
    SRC_DIR, CHAR_OUT, BG_OUT, UI_OUT, CHARACTER_MAP,
    find_pose_file, cutout_dark_studio
)

VFX_OUT = 'public/assets/vfx'


def strip_ground_shadow(im_rgba):
    """Fades faint low-saturation dark ground shadow in the bottom 16% of the frame."""
    arr = np.array(im_rgba)
    h, w, _ = arr.shape
    y_start = int(h * 0.82)
    sub_rgb = arr[y_start:, :, :3].astype(np.int16)
    luma = 0.299 * sub_rgb[:, :, 0] + 0.587 * sub_rgb[:, :, 1] + 0.114 * sub_rgb[:, :, 2]
    sat = sub_rgb.max(axis=2) - sub_rgb.min(axis=2)
    shadow_mask = (luma < 52) & (sat < 22)
    arr[y_start:, :, 3][shadow_mask] = 0
    return Image.fromarray(arr, mode='RGBA')


def measure_core_body_height(im_rgba):
    """Measures head-to-boots height inside central 36% horizontal strip around CoM."""
    arr = np.array(im_rgba)
    alpha = arr[:, :, 3] > 30
    ys, xs = np.where(alpha)
    if len(ys) == 0:
        return im_rgba.height
    cx = int(np.median(xs))
    half_band = max(40, int(im_rgba.width * 0.18))
    x0, x1 = max(0, cx - half_band), min(im_rgba.width, cx + half_band)
    band_ys = np.where(alpha[:, x0:x1])[0]
    if len(band_ys) == 0:
        return int(ys.max() - ys.min() + 1)
    return int(band_ys.max() - band_ys.min() + 1)


def renormalize_all_characters_uniform():
    for slug, spec in CHARACTER_MAP.items():
        if spec is None:
            continue
        out_dir = os.path.join(CHAR_OUT, slug)
        os.makedirs(out_dir, exist_ok=True)

        pose_paths = {}
        for p_name in ['idle', 'attack', 'defend', 'victory', 'defeat']:
            fp = find_pose_file(spec['include'], spec['poses'][p_name])
            if not fp and 'fallback_include' in spec and p_name in spec.get('fallback_poses', {}):
                fp = find_pose_file(spec['fallback_include'], spec['fallback_poses'][p_name])
            if not fp:
                fp = pose_paths.get('idle')
            pose_paths[p_name] = fp

        if not pose_paths.get('idle'):
            continue

        cutouts = {}
        for p_name, fp in pose_paths.items():
            if fp not in cutouts:
                cutouts[fp] = strip_ground_shadow(cutout_dark_studio(fp))

        trimmed = {}
        for p_name, fp in pose_paths.items():
            im = cutouts[fp]
            arr = np.array(im)
            ys, xs = np.where(arr[:, :, 3] > 25)
            if len(ys) == 0:
                trimmed[p_name] = im
            else:
                trimmed[p_name] = im.crop((int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1))

        # Scale strictly by idle's CORE BODY HEIGHT so every hero has identical stature!
        target_w, target_h = 640, 640
        anchor_x, anchor_y = 320, 616
        core_h = measure_core_body_height(trimmed['idle'])
        scale = 480.0 / max(1, core_h)
        # Allow wide weapons/capes up to 624px wide, only gently cap if wider
        if trimmed['idle'].width * scale > 624:
            scale = max(scale * 0.82, 624.0 / trimmed['idle'].width)

        for p_name in ['idle', 'attack', 'defend', 'victory', 'defeat']:
            crop = trimmed[p_name]
            nw = max(1, int(round(crop.width * scale)))
            nh = max(1, int(round(crop.height * scale)))
            if nw > target_w - 8 or nh > target_h - 8:
                fit = min((target_w - 8) / nw, (target_h - 8) / nh)
                nw = max(1, int(round(nw * fit)))
                nh = max(1, int(round(nh * fit)))
            resized = crop.resize((nw, nh), Image.Resampling.LANCZOS)
            canvas = Image.new('RGBA', (target_w, target_h), (0, 0, 0, 0))
            px = anchor_x - nw // 2
            py = max(4, anchor_y - nh)
            canvas.paste(resized, (px, py), resized)
            canvas.save(os.path.join(out_dir, f'{p_name}.png'), 'PNG')

        atk_p = os.path.join(out_dir, 'attack.png')
        shutil.copyfile(atk_p, os.path.join(out_dir, 'crit.png'))
        shutil.copyfile(atk_p, os.path.join(out_dir, 'ultimate.png'))
        print(f'[✓] {slug:24s} core_h={core_h:3d} -> scale={scale:.2f}')


def luma_to_alpha_vfx(img_path, out_path):
    """Converts pure-black-background VFX image into glowing transparent RGBA PNG."""
    with Image.open(img_path) as im:
        rgb = np.array(im.convert('RGB'), dtype=np.float32)
    max_ch = rgb.max(axis=2)
    # Smooth power curve so black background is 0 alpha and bright energy is solid
    alpha = np.clip((max_ch - 12.0) / 140.0, 0.0, 1.0) ** 0.75 * 255.0
    rgba = np.dstack([np.clip(rgb, 0, 255), alpha]).astype(np.uint8)
    Image.fromarray(rgba, mode='RGBA').save(out_path, 'PNG')


def deploy_maps_ui_cards_vfx():
    os.makedirs(BG_OUT, exist_ok=True)
    os.makedirs(UI_OUT, exist_ok=True)
    os.makedirs(VFX_OUT, exist_ok=True)

    # 1. Replace Campaign Maps (bg_map_act1..4.jpg)
    parchment_map = os.path.join(SRC_DIR, 'Three_kingdoms_map_background_di…_223a1429.jpg')
    if not os.path.exists(parchment_map):
        for f in os.listdir(SRC_DIR):
            if f.startswith('Three_kingdoms_map_background'):
                parchment_map = os.path.join(SRC_DIR, f)
                break
    war_map = os.path.join(SRC_DIR, 'Three_Kingdoms_game_map_design_aa286a57.jpg')
    if os.path.exists(parchment_map):
        shutil.copyfile(parchment_map, os.path.join(BG_OUT, 'bg_map_act1.jpg'))
        shutil.copyfile(parchment_map, os.path.join(BG_OUT, 'bg_map_act3.jpg'))
    if os.path.exists(war_map):
        shutil.copyfile(war_map, os.path.join(BG_OUT, 'bg_map_act2.jpg'))
        shutil.copyfile(war_map, os.path.join(BG_OUT, 'bg_map_act4.jpg'))
    print('[✓] Maps: bg_map_act1..4.jpg updated')

    # 2. Replace Battle Pile & Compendium buttons with carved bronze medallions
    pile_map = {
        'btn_draw_pile.png': 'sys_scroll_round.png',
        'btn_discard_pile.png': 'sys_bag_round.png',
        'btn_exhaust_pile.png': 'sys_treasury_round.png',
        'btn_compendium.png': 'sys_map_round.png',
    }
    for dst_f, src_f in pile_map.items():
        sp = os.path.join(UI_OUT, src_f)
        if os.path.exists(sp):
            shutil.copyfile(sp, os.path.join(UI_OUT, dst_f))
    print('[✓] UI: Battle pile & compendium medallions updated')

    # 3. Slice dark ornate card frame & 3D UI card frames
    dark_frame_src = os.path.join(SRC_DIR, '【UI_-_暗黑国风卡牌边框】_c5c925aa.jpg')
    if os.path.exists(dark_frame_src):
        df = cutout_dark_studio(dark_frame_src)
        arr = np.array(df)
        ys, xs = np.where(arr[:, :, 3] > 25)
        if len(ys) > 0:
            df = df.crop((int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1))
        df.save(os.path.join(UI_OUT, 'card_frame_dark.png'), 'PNG')
        print('[✓] UI: card_frame_dark.png sliced')

    ui_sheet = os.path.join(SRC_DIR, 'Three_kingdoms_game_UI_elements_12d05e44.jpg')
    if os.path.exists(ui_sheet):
        with Image.open(ui_sheet) as im:
            rgb = np.array(im.convert('RGB'))
        h, w, _ = rgb.shape
        # Top 40% contains 8 ornate card frames evenly spaced horizontally
        top_band = rgb[:int(h * 0.41), :, :]
        bw = w // 8
        frame_names = [
            'card_frame_jade.png', 'card_frame_dragon.png', 'card_frame_tiger.png',
            'card_frame_cloud.png', 'card_frame_crimson.png', 'card_frame_phoenix.png',
            'card_frame_azure.png', 'card_frame_gold.png'
        ]
        for idx, fname in enumerate(frame_names):
            sub_rgb = top_band[:, idx * bw:(idx + 1) * bw, :]
            luma = 0.299 * sub_rgb[:, :, 0] + 0.587 * sub_rgb[:, :, 1] + 0.114 * sub_rgb[:, :, 2]
            alpha = np.where(luma > 14, 255, 0).astype(np.uint8)
            sub_im = Image.fromarray(np.dstack([sub_rgb, alpha]), mode='RGBA')
            ys, xs = np.where(alpha > 0)
            if len(ys) > 0:
                sub_im = sub_im.crop((int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1))
            sub_im.save(os.path.join(UI_OUT, fname), 'PNG')
        print('[✓] UI: 8 ornate card frames sliced')

    # 4. Deploy upgraded VFX sprites
    vfx_map = {
        'vfx_slash_dragon.jpg': ('【特效_-_弧光斩击VFX】_c8c5833e.jpg', False),
        'vfx_fire_burst.jpg': ('【特效_-_重击劈砍火花VFX】_69f1b851.jpg', False),
        'vfx_green_dragon_slash.png': ('Three_Kingdoms_game_skill_slash_77238e84.jpg', True),
        'vfx_trigram_thunder.png': ('【特效_-_暗黑法术光束VFX】_78820c55.jpg', True),
        'vfx_golden_bell_whirl.png': ('【特效_-_爆发气场VFX】_6c4f4935.jpg', True),
        'vfx_arrow_trail.png': ('【特效_-_幽冥箭矢轨迹VFX】_e3afcd40.jpg', True),
        'vfx_ghost_mist.png': ('【特效_-_怨魂迷雾VFX】_4b4db780.jpg', True),
    }
    for dst_v, (src_v, to_png) in vfx_map.items():
        sp = os.path.join(SRC_DIR, src_v)
        dp = os.path.join(VFX_OUT, dst_v)
        if os.path.exists(sp):
            if to_png:
                luma_to_alpha_vfx(sp, dp)
            else:
                shutil.copyfile(sp, dp)
            print(f'[✓] VFX: {dst_v} <- {src_v}')


if __name__ == '__main__':
    deploy_maps_ui_cards_vfx()
    renormalize_all_characters_uniform()
    print('[✓] ALL CHARACTER SIZES, MAPS, UI, CARDS & VFX UPGRADED!')
