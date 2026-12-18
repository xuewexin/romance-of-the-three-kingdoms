#!/usr/bin/env python3
"""
scripts/import_asset_library.py
High-precision pipeline to import all character sprites, enemy soldiers, backgrounds,
Imperial Seal, and UI assets from `三国游戏整合素材库` into `public/assets/`.
"""

import os
import glob
import shutil
import cv2
import numpy as np
from PIL import Image

SRC_DIR = '三国游戏整合素材库'
CHAR_OUT = 'public/assets/characters'
BG_OUT = 'public/assets/backgrounds'
UI_OUT = 'public/assets/ui'

# Mapping: slug -> (prefix_patterns, {pose_key: [keyword_priority_list]})
CHARACTER_MAP = {
    'guanyu': {
        'include': ['【关羽_-_'],
        'poses': {
            'idle': ['抚须起手'],
            'attack': ['华丽青光半月斩', '斩击'],
            'defend': ['格挡'],
            'victory': ['胜利'],
            'defeat': ['败北'],
        }
    },
    'liubei': None,  # alias handled below
    'liu_bei': {
        'include': ['【刘备_-_'],
        'poses': {
            'idle': ['起手（绿披风', '起手'],
            'attack': ['仁德双股剑斩'],
            'defend': ['冲刺（绿披风', '冲刺'],
            'victory': ['胜利'],
            'defeat': ['败北'],
        },
        'fallback_include': ['刘备_-_'],
        'fallback_poses': {'defend': ['格挡']}
    },
    'zhang_fei': {
        'include': ['【张飞_-_'],
        'poses': {
            'idle': ['咆哮起手'],
            'attack': ['狂怒黑紫咆雷蛇矛'],
            'defend': ['格挡'],
            'victory': ['胜利'],
            'defeat': ['败北'],
        }
    },
    'zhao_yun': {
        'include': ['【赵云_-_'],
        'poses': {
            'idle': ['起手'],
            'attack': ['龙胆百裂枪'],
            'defend': ['格挡'],
            'victory': ['胜利'],
            'defeat': ['败北'],
        }
    },
    'zhugeliang': {
        'include': ['【诸葛亮_-_'],
        'poses': {
            'idle': ['摇扇起手'],
            'attack': ['八卦七星阵'],
            'defend': ['格挡'],
            'victory': ['胜利'],
            'defeat': ['败北'],
        }
    },
    'ma_chao': {
        'include': ['【马超_-_'],
        'poses': {
            'idle': ['起手'],
            'attack': ['冰龙雷光刺'],
            'defend': ['格挡'],
            'victory': ['胜利'],
            'defeat': ['败北'],
        }
    },
    'huang_zhong': {
        'include': ['【黄忠_-_'],
        'poses': {
            'idle': ['起手'],
            'attack': ['烈焰凤羽射击'],
            'defend': ['格挡'],
            'victory': ['胜利'],
            'defeat': ['败北'],
        }
    },
    'pang_tong': {
        'include': ['【庞统_-_'],
        'poses': {
            'idle': ['起手'],
            'attack': ['连环业火'],
            'defend': ['格挡'],
            'victory': ['胜利'],
            'defeat': ['败北'],
        }
    },
    'jiang_wei': {
        'include': ['【姜维_-_'],
        'poses': {
            'idle': ['起手'],
            'attack': ['麒麟破云枪'],
            'defend': ['格挡'],
            'victory': ['胜利'],
            'defeat': ['败北'],
        }
    },
    'caocao': {
        'include': ['【曹操_-_'],
        'poses': {
            'idle': ['拔剑起手'],
            'attack': ['倚天斩击'],
            'defend': ['格挡'],
            'victory': ['胜利'],
            'defeat': ['败北'],
        }
    },
    'xiahou_dun': {
        'include': ['【夏侯惇_-_'],
        'poses': {
            'idle': ['起手'],
            'attack': ['斩击'],
            'defend': ['格挡'],
            'victory': ['胜利'],
            'defeat': ['败北'],
        }
    },
    'zhang_liao': {
        'include': ['【张辽_-_'],
        'poses': {
            'idle': ['起手'],
            'attack': ['逍遥津风雷斩'],
            'defend': ['格挡'],
            'victory': ['胜利'],
            'defeat': ['败北'],
        }
    },
    'sima_yi': {
        'include': ['【司马懿_-_'],
        'poses': {
            'idle': ['抬扇'],
            'attack': ['暗雷（单人', '暗雷'],
            'defend': ['格挡'],
            'victory': ['胜利'],
            'defeat': ['败北'],
        }
    },
    'dian_wei': {
        'include': ['【典韦_-_'],
        'poses': {
            'idle': ['起手'],
            'attack': ['恶来双戟裂地击'],
            'defend': ['格挡'],
            'victory': ['胜利'],
            'defeat': ['败北'],
        }
    },
    'guo_jia': {
        'include': ['【郭嘉_-_'],
        'poses': {
            'idle': ['起手'],
            'attack': ['遗计定辽东'],
            'defend': ['格挡'],
            'victory': ['胜利'],
            'defeat': ['败北'],
        }
    },
    'zhou_yu': {
        'include': ['【周瑜_-_'],
        'poses': {
            'idle': ['起手'],
            'attack': ['赤壁烈焰击'],
            'defend': ['格挡'],
            'victory': ['胜利'],
            'defeat': ['败北'],
        }
    },
    'ganning': {
        'include': ['【甘宁_-_'],
        'poses': {
            'idle': ['起手'],
            'attack': ['锦帆分水斩'],
            'defend': ['格挡'],
            'victory': ['胜利'],
            'defeat': ['败北'],
        }
    },
    'sun_ce': {
        'include': ['【孙策_-_'],
        'poses': {
            'idle': ['起手'],
            'attack': ['霸王烈焰击'],
            'defend': ['格挡'],
            'victory': ['胜利'],
            'defeat': ['败北'],
        }
    },
    'lu_xun': {
        'include': ['【陆逊_-_'],
        'poses': {
            'idle': ['起手'],
            'attack': ['火烧连营斩'],
            'defend': ['格挡'],
            'victory': ['胜利'],
            'defeat': ['败北'],
        }
    },
    'taishi_ci': {
        'include': ['【太史慈_-_'],
        'poses': {
            'idle': ['起手'],
            'attack': ['弦无虚发'],
            'defend': ['格挡'],
            'victory': ['胜利'],
            'defeat': ['败北'],
        }
    },
    'lu_meng': {
        'include': ['【吕蒙_-_'],
        'poses': {
            'idle': ['起手（水波华丽', '起手'],
            'attack': ['斩击（水龙巨浪', '白衣渡江斩'],
            'defend': ['格挡（水障防护', '格挡'],
            'victory': ['胜利（水韵归鞘', '胜利'],
            'defeat': ['败北（水雾消散', '败北'],
        }
    },
    'sun_shangxiang': {
        'include': ['孙尚香_-_'],
        'poses': {
            'idle': ['搭箭'],
            'attack': ['凤羽箭雨'],
            'defend': ['格挡'],
            'victory': ['胜利'],
            'defeat': ['败北'],
        }
    },
    'lvbu': {
        'include': ['吕布_-_'],
        'poses': {
            'idle': ['戟立'],
            'attack': ['霸斩'],
            'defend': ['格挡'],
            'victory': ['咆哮'],
            'defeat': ['败北'],
        }
    },
    'diao_chan': {
        'include': ['【貂蝉_-_'],
        'poses': {
            'idle': ['起手'],
            'attack': ['月华莲舞攻击'],
            'defend': ['格挡'],
            'victory': ['胜利'],
            'defeat': ['败北'],
        }
    },
    'zhang_jiao': {
        'include': ['【张角_-_'],
        'poses': {
            'idle': ['起手'],
            'attack': ['苍天已死黄天当立'],
            'defend': ['格挡'],
            'victory': ['胜利'],
            'defeat': ['败北'],
        }
    },
    'yuan_shao': {
        'include': ['【袁绍_-_'],
        'poses': {
            'idle': ['起手'],
            'attack': ['四世三公斩'],
            'defend': ['格挡'],
            'victory': ['胜利'],
            'defeat': ['败北'],
        }
    },
    'yuan_shu': {
        'include': ['【袁术_-_'],
        'poses': {
            'idle': ['起手'],
            'attack': ['仲家帝威斩'],
            'defend': ['格挡'],
            'victory': ['胜利'],
            'defeat': ['败北'],
        }
    },
    # Brand-new playable/boss generals from asset library
    'gongsun_zan': {
        'include': ['【公孙瓒_-_'],
        'poses': {
            'idle': ['起手'],
            'attack': ['白马义从突击'],
            'defend': ['格挡'],
            'victory': ['胜利'],
            'defeat': ['败北'],
        }
    },
    'wei_yan': {
        'include': ['【魏延_-_'],
        'poses': {
            'idle': ['起手'],
            'attack': ['狂骨风火斩'],
            'defend': ['格挡'],
            'victory': ['胜利'],
            'defeat': ['败北'],
        }
    },
    'xiahou_yuan': {
        'include': ['【夏侯渊_-_'],
        'poses': {
            'idle': ['起手'],
            'attack': ['疾风连星射'],
            'defend': ['格挡'],
            'victory': ['胜利'],
            'defeat': ['败北'],
        }
    },
    'xu_chu': {
        'include': ['【许褚_-_'],
        'poses': {
            'idle': ['起手'],
            'attack': ['虎痴碎岩击'],
            'defend': ['格挡'],
            'victory': ['胜利'],
            'defeat': ['败北'],
        }
    },
    'sun_quan': {
        'include': ['【孙权_-_'],
        'poses': {
            'idle': ['拔剑起手'],
            'attack': ['紫电水龙斩'],
            'defend': ['格挡'],
            'victory': ['胜利'],
            'defeat': ['败北'],
        }
    },
    'dong_zhuo': {
        'include': ['【董卓_-_'],
        'poses': {
            'idle': ['起手'],
            'attack': ['九环煞血斩'],
            'defend': ['格挡'],
            'victory': ['胜利'],
            'defeat': ['败北'],
        }
    },
    'hua_xiong': {
        'include': ['【华雄_-_'],
        'poses': {
            'idle': ['起手'],
            'attack': ['西凉狂风斩'],
            'defend': ['格挡'],
            'victory': ['胜利'],
            'defeat': ['败北'],
        }
    },
    # Dedicated enemy soldier classes
    'soldier_yellow_turban': {
        'include': ['黄巾军_-_'],
        'poses': {
            'idle': ['防御'],
            'attack': ['攻击'],
            'defend': ['防御'],
            'victory': ['攻击'],
            'defeat': ['死亡'],
        }
    },
    'soldier_yellow_priest': {
        'include': ['【敌兵_-_黄巾妖术祭司】'],
        'poses': {
            'idle': ['黄巾妖术祭司'],
            'attack': ['黄巾妖术祭司'],
            'defend': ['黄巾妖术祭司'],
            'victory': ['黄巾妖术祭司'],
            'defeat': ['黄巾妖术祭司'],
        }
    },
    'soldier_xiliang': {
        'include': ['西凉铁骑_-_'],
        'poses': {
            'idle': ['防御'],
            'attack': ['冲锋'],
            'defend': ['防御'],
            'victory': ['冲锋'],
            'defeat': ['死亡'],
        }
    },
    'soldier_shu': {
        'include': ['蜀国士兵_-_'],
        'poses': {
            'idle': ['防御'],
            'attack': ['攻击'],
            'defend': ['防御'],
            'victory': ['冲锋'],
            'defeat': ['死亡'],
        }
    },
    'soldier_tiger_leopard': {
        'include': ['虎豹骑_-_'],
        'poses': {
            'idle': ['防御'],
            'attack': ['攻击'],
            'defend': ['防御'],
            'victory': ['冲锋'],
            'defeat': ['死亡'],
        }
    },
    'soldier_dongzhuo_guard': {
        'include': ['董卓亲卫_-_'],
        'poses': {
            'idle': ['防御'],
            'attack': ['攻击'],
            'defend': ['防御'],
            'victory': ['冲锋'],
            'defeat': ['死亡'],
        }
    },
    'soldier_wu_water': {
        'include': ['吴国士兵_-_'],
        'poses': {
            'idle': ['防御'],
            'attack': ['攻击'],
            'defend': ['防御'],
            'victory': ['冲锋'],
            'defeat': ['死亡'],
        }
    },
}

all_src_files = sorted([f for f in os.listdir(SRC_DIR) if f.lower().endswith(('.jpg', '.png'))])


def find_pose_file(includes, keywords):
    candidates = [f for f in all_src_files if any(inc in f for inc in includes)]
    for kw in keywords:
        for f in candidates:
            if kw in f:
                return os.path.join(SRC_DIR, f)
    return None


def cutout_dark_studio(img_path):
    """
    Fast, edge-preserving dark studio background removal:
    1. Uses PIL to load Unicode paths safely on Windows.
    2. Downscales 2x for fast GrabCut segmentation with dark-border initialization.
    3. Upsamples soft alpha matte back to 1344x756.
    4. Gently fades residual dark ground mist near the bottom edge so characters sit cleanly on pedestals.
    """
    with Image.open(img_path) as im_src:
        rgb_full = np.array(im_src.convert('RGB'))
    h, w, _ = rgb_full.shape

    # Downscale 2x for fast GrabCut
    sw, sh = w // 2, h // 2
    rgb_small = cv2.resize(rgb_full, (sw, sh), interpolation=cv2.INTER_AREA)
    luma_small = 0.299 * rgb_small[:, :, 0] + 0.587 * rgb_small[:, :, 1] + 0.114 * rgb_small[:, :, 2]

    mask = np.full((sh, sw), cv2.GC_PR_FGD, dtype=np.uint8)

    # Outer border as definite background when dark
    border = np.zeros((sh, sw), dtype=bool)
    border[:8, :] = True
    border[-8:, :] = True
    border[:, :12] = True
    border[:, -12:] = True
    mask[border & (luma_small < 55)] = cv2.GC_BGD

    # Connected dark studio background from corners
    dark_bin = (luma_small < 36).astype(np.uint8)
    ff_mask = np.zeros((sh + 2, sw + 2), dtype=np.uint8)
    for seed in [(0, 0), (sw - 1, 0), (0, sh - 1), (sw - 1, sh - 1)]:
        if dark_bin[seed[1], seed[0]] == 1:
            cv2.floodFill(dark_bin, ff_mask, seed, 2)
    mask[dark_bin == 2] = cv2.GC_PR_BGD
    mask[border & (dark_bin == 2)] = cv2.GC_BGD

    # Protect center character torso/head
    cy0, cy1 = int(sh * 0.16), int(sh * 0.84)
    cx0, cx1 = int(sw * 0.30), int(sw * 0.70)
    center_slice = mask[cy0:cy1, cx0:cx1]
    center_slice[center_slice == cv2.GC_BGD] = cv2.GC_PR_BGD

    bgdModel = np.zeros((1, 65), np.float64)
    fgdModel = np.zeros((1, 65), np.float64)
    cv2.grabCut(rgb_small, mask, None, bgdModel, fgdModel, 4, cv2.GC_INIT_WITH_MASK)

    fg_small = np.where((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)
    # Remove tiny isolated specks
    num_labels, labels, stats, _ = cv2.connectedComponentsWithStats(fg_small, connectivity=8)
    if num_labels > 1:
        # Keep components with area >= 120 px (allows detached VFX sparks/arrows while killing noise)
        cleaned = np.zeros_like(fg_small)
        for lbl in range(1, num_labels):
            if stats[lbl, cv2.CC_STAT_AREA] >= 120:
                cleaned[labels == lbl] = 255
        fg_small = cleaned

    fg_full = cv2.resize(fg_small, (w, h), interpolation=cv2.INTER_LINEAR)
    fg_full = cv2.GaussianBlur(fg_full, (3, 3), 0)

    # Also zero out ultra-dark corner mist so bounding box is tight
    luma_full = 0.299 * rgb_full[:, :, 0] + 0.587 * rgb_full[:, :, 1] + 0.114 * rgb_full[:, :, 2]
    fg_full[(luma_full < 14) & (fg_full < 180)] = 0

    rgba = np.dstack([rgb_full, fg_full])
    return Image.fromarray(rgba, mode='RGBA')


def normalize_and_save_character(slug, spec):
    out_dir = os.path.join(CHAR_OUT, slug)
    os.makedirs(out_dir, exist_ok=True)

    # Resolve all 5 poses
    pose_paths = {}
    for p_name in ['idle', 'attack', 'defend', 'victory', 'defeat']:
        fp = find_pose_file(spec['include'], spec['poses'][p_name])
        if not fp and 'fallback_include' in spec and p_name in spec.get('fallback_poses', {}):
            fp = find_pose_file(spec['fallback_include'], spec['fallback_poses'][p_name])
        if not fp:
            fp = pose_paths.get('idle')
        pose_paths[p_name] = fp

    if not pose_paths.get('idle'):
        print(f'[!] Skipping {slug}: no idle image found')
        return

    # Cutout all unique source files once
    cutouts = {}
    for p_name, fp in pose_paths.items():
        if fp not in cutouts:
            cutouts[fp] = cutout_dark_studio(fp)

    # Trim each cutout & compute shared scale from idle
    trimmed = {}
    bboxes = {}
    for p_name, fp in pose_paths.items():
        im = cutouts[fp]
        arr = np.array(im)
        ys, xs = np.where(arr[:, :, 3] > 25)
        if len(ys) == 0:
            trimmed[p_name] = im
            bboxes[p_name] = (im.width, im.height)
        else:
            y0, y1 = int(ys.min()), int(ys.max())
            x0, x1 = int(xs.min()), int(xs.max())
            crop = im.crop((x0, y0, x1 + 1, y1 + 1))
            trimmed[p_name] = crop
            bboxes[p_name] = (crop.width, crop.height)

    target_w, target_h = 640, 640
    anchor_x, anchor_y = 320, 616
    idle_w, idle_h = bboxes['idle']
    scale = min(560.0 / max(1, idle_h), 580.0 / max(1, idle_w))

    for p_name in ['idle', 'attack', 'defend', 'victory', 'defeat']:
        crop = trimmed[p_name]
        nw = max(1, int(round(crop.width * scale)))
        nh = max(1, int(round(crop.height * scale)))
        # Cap if extreme attack slash exceeds 640x640
        if nw > target_w - 16 or nh > target_h - 16:
            fit = min((target_w - 16) / nw, (target_h - 16) / nh)
            nw = max(1, int(round(nw * fit)))
            nh = max(1, int(round(nh * fit)))
        resized = crop.resize((nw, nh), Image.Resampling.LANCZOS)
        canvas = Image.new('RGBA', (target_w, target_h), (0, 0, 0, 0))
        px = anchor_x - nw // 2
        py = max(4, anchor_y - nh)
        canvas.paste(resized, (px, py), resized)
        canvas.save(os.path.join(out_dir, f'{p_name}.png'), 'PNG')

    # Map crit and ultimate to attack.png
    atk_p = os.path.join(out_dir, 'attack.png')
    shutil.copyfile(atk_p, os.path.join(out_dir, 'crit.png'))
    shutil.copyfile(atk_p, os.path.join(out_dir, 'ultimate.png'))
    print(f'[✓] {slug}: deployed 7 poses (640x640 RGBA, scale={scale:.2f})')


def deploy_backgrounds_and_ui():
    os.makedirs(BG_OUT, exist_ok=True)
    os.makedirs(UI_OUT, exist_ok=True)

    bg_map = {
        'bg_cover_warlords.jpg': '【海报_-_群雄逐鹿主封面】_141d7864.jpg',
        'bg_act1.jpg': 'Dark_fantasy_canyon_pass_scene_3230ea5b.jpg',
        'bg_act2.jpg': '【场景_-_虎牢关雄关战场】_f1018c06.jpg',
        'bg_act3.jpg': '【场景_-_赤壁水寨战场】_16c60498.jpg',
        'bg_act4.jpg': '【场景_-_三国皇宫暗黑大殿】_0b80f207.jpg',
        'bg_changban.jpg': '【场景_-_长坂坡古战场】_19670692.jpg',
        'bg_wuzhangyuan.jpg': '【场景_-_五丈原星空台战场】_9e252ccb.jpg',
    }
    for dst_name, src_name in bg_map.items():
        sp = os.path.join(SRC_DIR, src_name)
        if os.path.exists(sp):
            shutil.copyfile(sp, os.path.join(BG_OUT, dst_name))
            print(f'[✓] BG: {dst_name} <- {src_name}')

    # Imperial Seal cutout
    seal_src = os.path.join(SRC_DIR, '【道具_-_传国玉玺概念】_d9e47e18.jpg')
    if os.path.exists(seal_src):
        seal_cut = cutout_dark_studio(seal_src)
        arr = np.array(seal_cut)
        ys, xs = np.where(arr[:, :, 3] > 25)
        if len(ys) > 0:
            seal_trim = seal_cut.crop((int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1))
            seal_trim.thumbnail((512, 512), Image.Resampling.LANCZOS)
            seal_trim.save(os.path.join(UI_OUT, 'imperial_seal_majestic.png'), 'PNG')
            hdr = seal_trim.copy()
            hdr.thumbnail((128, 128), Image.Resampling.LANCZOS)
            hdr.save(os.path.join(UI_OUT, 'imperial_seal_header.png'), 'PNG')
            print('[✓] UI: imperial_seal_majestic.png & imperial_seal_header.png updated')

    # Slice the 4 ornate plaques from 【UI_-_国风按钮组件套件】_ee71e12b.jpg (2x2 grid)
    plaque_src = os.path.join(SRC_DIR, '【UI_-_国风按钮组件套件】_ee71e12b.jpg')
    if os.path.exists(plaque_src):
        plaque_cut = cutout_dark_studio(plaque_src)
        pw, ph = plaque_cut.size
        quads = {
            'btn_plaque_dragon.png': (0, 0, pw // 2, ph // 2),
            'btn_plaque_halberd.png': (pw // 2, 0, pw, ph // 2),
            'btn_plaque_pouch.png': (0, ph // 2, pw // 2, ph),
            'btn_plaque_compass.png': (pw // 2, ph // 2, pw, ph),
        }
        for qname, box in quads.items():
            sub = plaque_cut.crop(box)
            sarr = np.array(sub)
            ys, xs = np.where(sarr[:, :, 3] > 25)
            if len(ys) > 0:
                sub = sub.crop((int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1))
            sub.save(os.path.join(UI_OUT, qname), 'PNG')
        print('[✓] UI: 4 ornate plaques sliced from 【UI_-_国风按钮组件套件】')

    # Slice the 8 system icons from 【UI_-_系统功能按钮组件】_f831ebd7.jpg (4 cols x 2 rows)
    sys_src = os.path.join(SRC_DIR, '【UI_-_系统功能按钮组件】_f831ebd7.jpg')
    if os.path.exists(sys_src):
        sys_cut = cutout_dark_studio(sys_src)
        sw, sh = sys_cut.size
        cw, ch = sw // 4, sh // 2
        icon_names = [
            ('sys_bag_rect.png', 0, 0),
            ('sys_scroll_rect.png', 1, 0),
            ('sys_map_rect.png', 2, 0),
            ('sys_treasury_rect.png', 3, 0),
            ('sys_bag_round.png', 0, 1),
            ('sys_scroll_round.png', 1, 1),
            ('sys_map_round.png', 2, 1),
            ('sys_treasury_round.png', 3, 1),
        ]
        for iname, col, row in icon_names:
            sub = sys_cut.crop((col * cw, row * ch, (col + 1) * cw, (row + 1) * ch))
            sarr = np.array(sub)
            ys, xs = np.where(sarr[:, :, 3] > 25)
            if len(ys) > 0:
                sub = sub.crop((int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1))
            sub.save(os.path.join(UI_OUT, iname), 'PNG')
        print('[✓] UI: 8 system icons sliced from 【UI_-_系统功能按钮组件】')


if __name__ == '__main__':
    deploy_backgrounds_and_ui()
    for slug, spec in CHARACTER_MAP.items():
        if spec is None:
            continue
        normalize_and_save_character(slug, spec)
    print('[✓] ALL ASSETS FROM 三国游戏整合素材库 IMPORTED SUCCESSFULLY!')
