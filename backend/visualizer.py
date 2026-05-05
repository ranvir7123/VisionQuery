from PIL import Image, ImageDraw, ImageFont
import math

PALETTE = ["#FF6B6B", "#4ECDC4", "#FFD93D", "#A78BFA", "#F472B6", "#34D399"]


def hex_to_rgb(hex_color: str) -> tuple[int, int, int]:
    h = hex_color.lstrip("#")
    return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))


def draw_detections(
    image: Image.Image,
    detections: list[dict],
    color_map: dict[str, str],
) -> Image.Image:
    img = image.copy().convert("RGBA")
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)

    # Try to load a decent font; fall back to default
    try:
        font = ImageFont.truetype("arial.ttf", size=14)
        font_small = ImageFont.truetype("arial.ttf", size=12)
    except Exception:
        font = ImageFont.load_default()
        font_small = font

    for det in detections:
        query = det.get("query", det["label"])
        hex_color = color_map.get(query, PALETTE[0])
        r, g, b = hex_to_rgb(hex_color)
        box_color = (r, g, b, 255)
        fill_color = (r, g, b, 45)

        x1, y1, x2, y2 = det["box"]
        radius = 6

        # Filled rounded rect (semi-transparent)
        _draw_rounded_rect(draw, x1, y1, x2, y2, radius, fill=fill_color, outline=box_color, width=4)

        # Label
        label_text = f"{det['label']} {det['score']:.0%}"
        bbox = draw.textbbox((0, 0), label_text, font=font)
        text_w = bbox[2] - bbox[0]
        text_h = bbox[3] - bbox[1]
        pad = 4

        label_x1 = x1
        label_y1 = y1 - text_h - pad * 2 - 2
        label_x2 = x1 + text_w + pad * 2
        label_y2 = y1 - 2

        # Clamp label above box if it overflows top
        if label_y1 < 0:
            label_y1 = y1 + 2
            label_y2 = y1 + text_h + pad * 2 + 2

        draw.rectangle([label_x1, label_y1, label_x2, label_y2], fill=(r, g, b, 230))
        draw.text((label_x1 + pad, label_y1 + pad), label_text, fill=(255, 255, 255, 255), font=font)

    # Composite
    result = Image.alpha_composite(img, overlay).convert("RGB")
    return result


def _draw_rounded_rect(draw, x1, y1, x2, y2, radius, fill, outline, width):
    # Draw filled rounded rectangle
    draw.rounded_rectangle([x1, y1, x2, y2], radius=radius, fill=fill, outline=outline, width=width)


def build_color_map(queries: list[str]) -> dict[str, str]:
    return {q: PALETTE[i % len(PALETTE)] for i, q in enumerate(queries)}
