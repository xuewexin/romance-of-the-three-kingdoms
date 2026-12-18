"""关羽样板序列帧：统一缩放到 480x640，按动作分组拼接精灵表，并输出帧清单。

输入：public/assets/characters/guanyu/sample/frames/<state>_<n>.png
输出：
  - 同目录覆盖为 480x640 规整帧
  - sample/spritesheet.png（按动作分组的两行精灵表）
  - sample/frame_manifest.json（动作 -> 帧序列、循环方式、建议帧间隔）
"""
from pathlib import Path
import json
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent / "public" / "assets" / "characters" / "guanyu" / "sample"
FRAMES = ROOT / "frames"
WEBP_DIR = ROOT / "frames-webp"
FRAME_W, FRAME_H = 480, 640
WEBP_QUALITY = 80

# 动作 -> 帧文件名（不含扩展名）；loop=循环播放，once=播放一次后停在末帧
ACTIONS = [
    ("idle",    ["idle_1", "idle_2"],            True,  900),
    ("attack",  ["attack_1", "attack_2", "attack_3"], False, 180),
    ("defend",  ["defend_1", "defend_2"],        True,  500),
    ("victory", ["victory_1", "victory_2"],      True,  800),
    ("defeat",  ["defeat_1", "defeat_2"],        True,  1000),
]


def normalize_frames() -> None:
    for _, names, _, _ in ACTIONS:
        for name in names:
            p = FRAMES / f"{name}.png"
            img = Image.open(p).convert("RGB")
            if img.size != (FRAME_W, FRAME_H):
                img = img.resize((FRAME_W, FRAME_H), Image.LANCZOS)
            img.save(p, "PNG", optimize=True)
            print(f"normalized {name}.png  {img.size}")


def export_webp() -> None:
    WEBP_DIR.mkdir(parents=True, exist_ok=True)
    for _, names, _, _ in ACTIONS:
        for name in names:
            img = Image.open(FRAMES / f"{name}.png").convert("RGB")
            out = WEBP_DIR / f"{name}.webp"
            img.save(out, "WEBP", quality=WEBP_QUALITY, method=6)
            print(f"webp {name}.webp  {out.stat().st_size/1024:.1f}KB")


def build_spritesheet() -> None:
    rows = [[name for _, names, _, _ in ACTIONS[:2] for name in names],
            [name for _, names, _, _ in ACTIONS[2:] for name in names]]
    cols = max(len(r) for r in rows)
    sheet = Image.new("RGB", (cols * FRAME_W, len(rows) * FRAME_H), (18, 18, 18))
    for r, row in enumerate(rows):
        for c, name in enumerate(row):
            img = Image.open(FRAMES / f"{name}.png")
            sheet.paste(img, (c * FRAME_W, r * FRAME_H))
    sheet.save(ROOT / "spritesheet.png", "PNG", optimize=True)
    print(f"spritesheet.png  {sheet.size}")


def build_manifest() -> None:
    manifest = {
        "character": "guanyu",
        "frameSize": [FRAME_W, FRAME_H],
        "facing": "right",
        "note": "样板序列帧：idle/defend/victory/defeat 循环播放；attack 播放一次后回到 idle。frames-webp 为运行时压缩帧，frames 为 PNG 源。",
        "actions": {
            action: {
                "frames": [f"frames-webp/{n}.webp" for n in names],
                "pngFrames": [f"frames/{n}.png" for n in names],
                "loop": loop,
                "frameMs": ms,
            }
            for action, names, loop, ms in ACTIONS
        },
    }
    (ROOT / "frame_manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print("frame_manifest.json written")


if __name__ == "__main__":
    normalize_frames()
    export_webp()
    build_spritesheet()
    build_manifest()
