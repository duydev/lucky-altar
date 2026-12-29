"""Turns the large source images into small sprites that share one colour palette.

Usage: python tools/build_sprites.py [SOURCE_DIR] [OUTPUT_DIR]

Each image is cropped to its content, scaled down, and every pixel is replaced by the closest palette
colour (compared in Oklab, which matches how people see colour differences).
Requires: pip install -r tools/requirements.txt
"""

import argparse
from pathlib import Path

import numpy as np
from PIL import Image

# Documented in docs/design/palette.md. The last three are accents, used only where asked for.
PALETTE = """
24151B 3A2326 572D2A 76402E 995A37 C1814A E3AE72 F8D5A1 FFF0D2
4A171F 701F2A A12E31 C94436 E45D42 F17B58
6E4821 A46C26 D69A32 F4C553 FFE38A FFF4BD
22453E 32685A 4A9075 76B99A B8D9BB
22394D 355E78 5592A6 91C2CB C9DDE2 F5F3E8
E8838F F7B9B8 F08A1D
""".split()
PINKS = [PALETTE.index("E8838F"), PALETTE.index("F7B9B8")]
ORANGE = PALETTE.index("F08A1D")

# Grid of icons.png, row by row.
ICONS = ["shop", "grid", "pin", "rocket", "minus", "plus", "bell", "close"]
ICON_COLUMNS, ICON_ROWS, ICON_SIZE = 4, 2, 24


def hex_to_rgb(color):
    return [int(color[i : i + 2], 16) for i in (0, 2, 4)]


def to_oklab(rgb):
    c = rgb / 255.0
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    to_lms = np.array(
        [
            [0.4122214708, 0.5363325363, 0.0514459929],
            [0.2119034982, 0.6806995451, 0.1073969566],
            [0.0883024619, 0.2817188376, 0.6299787005],
        ]
    )
    to_lab = np.array(
        [
            [0.2104542553, 0.7936177850, -0.0040720468],
            [1.9779984951, -2.4285922050, 0.4505937099],
            [0.0259040371, 0.7827717662, -0.8086757660],
        ]
    )
    return np.cbrt(c @ to_lms.T) @ to_lab.T


PALETTE_RGB = np.array([hex_to_rgb(color) for color in PALETTE], float)
PALETTE_LAB = to_oklab(PALETTE_RGB)


def load(path, box=None):
    """Reads an image as RGBA floats with hard edges, cropped to what is visible."""
    image = Image.open(path).convert("RGBA")
    if box:
        image = image.crop(box)
    pixels = np.array(image).astype(float)
    pixels[..., 3] = np.where(pixels[..., 3] > 127, 255, 0)
    ys, xs = np.nonzero(pixels[..., 3])
    return pixels[ys.min() : ys.max() + 1, xs.min() : xs.max() + 1]


def shrink(pixels, width=None, height=None):
    """Scales to a width or a height, keeping proportions. Returns colours and a visibility mask."""
    old_height, old_width = pixels.shape[:2]
    if width:
        height = max(1, round(old_height * width / old_width))
    else:
        width = max(1, round(old_width * height / old_height))
    # Weight colours by alpha so transparent pixels do not darken the edges.
    weighted = pixels.copy()
    weighted[..., :3] *= pixels[..., 3:] / 255
    channels = [
        np.array(
            Image.fromarray(weighted[..., i].astype(np.float32)).resize((width, height), Image.BOX)
        )
        for i in range(4)
    ]
    result = np.stack(channels, -1)
    alpha = result[..., 3]
    result[..., :3] /= np.maximum(alpha[..., None] / 255, 1e-6)
    return np.clip(result[..., :3], 0, 255), alpha > 127


def quantize(rgb, pinks=False, orange=False):
    """Returns the palette index closest to each pixel."""
    distance = ((to_oklab(rgb)[..., None, :] - PALETTE_LAB) ** 2).sum(-1)
    if not pinks:
        distance[..., PINKS] = np.inf
    if not orange:
        distance[..., ORANGE] = np.inf
    return distance.argmin(-1)


def despeckle(indexes, mask, first_row, passes):
    """Flattens mottled areas: a pixel unlike its neighbours takes the most common colour nearby."""
    height, width = indexes.shape
    for _ in range(passes):
        result = indexes.copy()
        for y in range(max(1, first_row), height - 1):
            for x in range(1, width - 1):
                if not mask[y, x]:
                    continue
                window = np.s_[y - 1 : y + 2, x - 1 : x + 2]
                nearby = indexes[window][mask[window]]
                values, counts = np.unique(nearby, return_counts=True)
                same = (nearby == indexes[y, x]).sum() - 1
                if same <= 2 and counts.max() >= 4:
                    result[y, x] = values[counts.argmax()]
        indexes = result
    return indexes


def simplify_blue_robe(pixels):
    """Reduces the blue of Thần Tài's robe to three flat shades."""
    r, g, b = pixels[..., 0], pixels[..., 1], pixels[..., 2]
    blue = (b > r + 25) & (b > g + 15)
    lightness = to_oklab(pixels[..., :3])[..., 0]
    result = pixels.copy()
    for low, high, color in ((-1, 0.36, "22394D"), (0.36, 0.48, "355E78"), (0.48, 2, "5592A6")):
        result[blue & (lightness > low) & (lightness <= high), :3] = hex_to_rgb(color)
    return result


def save(path, indexes, mask):
    rgba = np.zeros((*indexes.shape, 4), np.uint8)
    rgba[..., :3] = PALETTE_RGB[indexes]
    rgba[..., 3] = 255
    rgba[~mask] = 0
    Image.fromarray(rgba).save(path)
    print(f"{path.name}: {indexes.shape[1]}x{indexes.shape[0]}")


# Sprite name (same in source/ and web/sprites/) and how to build it.
SPRITES = {
    "than_tai": {"width": 66, "prepare": simplify_blue_robe},
    "ong_dia": {"width": 66},
    "bat_huong": {"width": 50},
    "ong_xam": {"width": 24},
    "the_xam": {"height": 76},
    "mo": {"width": 52},
    "dui_mo": {"width": 28},
    "tay_lay": {"width": 34},
    "binh_hoa": {"width": 42, "pinks": True},
    "mam_qua": {"width": 50, "orange": True},
    "chan_den": {"width": 20},
    "ban_tra": {"width": 128},
    "khay_nuoc": {"width": 92},
    "coc_vang": {"width": 56},
}


def build_sprite(source, output, name, width=None, height=None, prepare=None, **accents):
    pixels = load(source / f"{name}.png")
    if prepare:
        pixels = prepare(pixels)
    rgb, mask = shrink(pixels, width, height)
    save(output / f"{name}.png", quantize(rgb, **accents), mask)


def build_shrine(source, output):
    rgb, mask = shrink(load(source / "shrine.png"), width=300)
    # The roof has fine detail worth keeping; the wood below it is only noisy.
    first_row = int(mask.shape[0] * 0.36)
    save(output / "shrine.png", despeckle(quantize(rgb), mask, first_row, passes=3), mask)


def build_icons(source, output):
    path = source / "icons.png"
    with Image.open(path) as sheet:
        width, height = sheet.size
    for i, name in enumerate(ICONS):
        column, row = i % ICON_COLUMNS, i // ICON_COLUMNS
        box = (
            column * width // ICON_COLUMNS,
            row * height // ICON_ROWS,
            (column + 1) * width // ICON_COLUMNS,
            (row + 1) * height // ICON_ROWS,
        )
        pixels = load(path, box)
        longest = "width" if pixels.shape[1] >= pixels.shape[0] else "height"
        rgb, mask = shrink(pixels, **{longest: ICON_SIZE})
        save(output / f"ic_{name}.png", quantize(rgb), mask)


def main():
    parser = argparse.ArgumentParser(description="Build web/sprites from the images in source/.")
    parser.add_argument("source", nargs="?", type=Path, default=Path("source"))
    parser.add_argument("output", nargs="?", type=Path, default=Path("web/sprites"))
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)

    build_shrine(args.source, args.output)
    for name, options in SPRITES.items():
        build_sprite(args.source, args.output, name, **options)
    build_icons(args.source, args.output)


if __name__ == "__main__":
    main()
