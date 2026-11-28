"""Build web-ready AVIF, WebP, and JPEG versions of product photos.

Usage: python3 scripts/optimize-images.py assets/products/source/*.png

For each input photo, writes to assets/products/:
  <name>-400.avif / -400.webp / -400.jpg   (phones, small tiles)
  <name>-800.avif / -800.webp / -800.jpg   (desktop, high-density screens)
"""
import sys
from pathlib import Path

from PIL import Image, ImageOps

OUT_DIR = Path(__file__).resolve().parent.parent / "assets" / "products"
WIDTHS = (400, 800)
FORMATS = {
    "avif": {"quality": 50},
    "webp": {"quality": 78, "method": 6},
    "jpg": {"quality": 80, "optimize": True, "progressive": True},
}


def build(src: Path) -> None:
    img = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
    name = src.stem
    for width in WIDTHS:
        w = min(width, img.width)
        resized = img.resize((w, round(img.height * w / img.width)), Image.LANCZOS)
        for ext, opts in FORMATS.items():
            out = OUT_DIR / f"{name}-{width}.{ext}"
            resized.save(out, "JPEG" if ext == "jpg" else ext.upper(), **opts)
            print(f"{out.relative_to(OUT_DIR.parent.parent)}  {resized.width}x{resized.height}  {out.stat().st_size // 1024} KB")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    for arg in sys.argv[1:]:
        build(Path(arg))
