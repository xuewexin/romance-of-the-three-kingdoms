"""压缩 public/assets 下新生成的 UI 贴图与舆图背景，控制网页加载体积。"""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent / "public" / "assets"

# (相对目录, 文件名, 目标宽, 格式, 质量)
JOBS = [
    ("ui", "btn_primary_wood_gold.png", 800, "PNG", 90),
    ("ui", "btn_primary_wood_gold_hover.png", 800, "PNG", 90),
    ("ui", "btn_secondary_bronze.png", 800, "PNG", 90),
    ("ui", "btn_secondary_bronze_hover.png", 800, "PNG", 90),
    ("ui", "btn_continue_tally.png", 800, "PNG", 90),
    ("ui", "btn_continue_tally_hover.png", 800, "PNG", 90),
    ("ui", "panel_parchment.png", 1024, "PNG", 90),
    ("backgrounds", "bg_map_act1.jpg", 1600, "JPEG", 82),
    ("backgrounds", "bg_map_act2.jpg", 1600, "JPEG", 82),
    ("backgrounds", "bg_map_act3.jpg", 1600, "JPEG", 82),
    ("backgrounds", "bg_map_act4.jpg", 1600, "JPEG", 82),
]


def main() -> None:
    for sub, name, target_w, fmt, quality in JOBS:
        p = ROOT / sub / name
        if not p.exists():
            print(f"skip missing: {p}")
            continue
        img = Image.open(p)
        if img.width > target_w:
            h = round(img.height * target_w / img.width)
            img = img.resize((target_w, h), Image.LANCZOS)
        before = p.stat().st_size
        if fmt == "PNG":
            img.save(p, "PNG", optimize=True)
        else:
            if img.mode != "RGB":
                img = img.convert("RGB")
            img.save(p, "JPEG", quality=quality, optimize=True)
        after = p.stat().st_size
        print(f"{name:34s} {before/1024:8.1f}KB -> {after/1024:8.1f}KB  {img.size}")


if __name__ == "__main__":
    main()
