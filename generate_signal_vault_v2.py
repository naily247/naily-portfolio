
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
import math
import json
import zipfile

# ============================================================
# SIGNAL VAULT V2 — PROCEDURAL FRAME GENERATOR
#
# 300 frames | 1672 × 941 | WebP
#
# Fixed environment:
#   Soft blush / lilac editorial gradient
#
# Animated objects:
#   Minimal dusty-rose envelope
#   Dark burgundy invitation card
#
# No wax seals.
# No random particles.
# No background movement.
# No generated-object inconsistencies.
# ============================================================

WIDTH = 1672
HEIGHT = 941
FRAME_COUNT = 300

ROOT = Path(
    "public/images/signal-vault-cinematic-v2"
)

FRAMES = ROOT / "frames"
FRAMES.mkdir(parents=True, exist_ok=True)

OUTPUT_ZIP = Path("signal-vault-cinematic-v2.zip")

# ============================================================
# PALETTE
# ============================================================

BG_TOP = (239, 212, 222)
BG_MIDDLE = (230, 211, 227)
BG_BOTTOM = (212, 194, 218)

ENVELOPE = (211, 172, 178)
ENVELOPE_LIGHT = (233, 196, 199)
ENVELOPE_DARK = (180, 139, 151)

AUBERGINE = (43, 24, 40)
BURGUNDY = (120, 52, 71)
DUSTY_ROSE = (188, 137, 149)
TERRACOTTA = (193, 122, 96)
CHAMPAGNE = (216, 199, 161)
BLUSH = (241, 221, 224)

# ============================================================
# MATH HELPERS
# ============================================================

def clamp(value, minimum=0.0, maximum=1.0):
    return max(minimum, min(maximum, value))


def lerp(a, b, t):
    return a + (b - a) * t


def smoothstep(t):
    t = clamp(t)
    return t * t * (3 - 2 * t)


def ease_out(t):
    t = clamp(t)
    return 1 - (1 - t) ** 3


def phase(frame, start, end, easing=smoothstep):
    return easing((frame - start) / (end - start))


def mix_color(a, b, t):
    return tuple(
        round(lerp(a[i], b[i], t))
        for i in range(3)
    )


# ============================================================
# FIXED BACKGROUND
#
# Created ONCE and reused for all 300 frames.
# ============================================================

def make_background():
    image = Image.new(
        "RGB",
        (WIDTH, HEIGHT),
        BG_TOP
    )

    draw = ImageDraw.Draw(image)

    for y in range(HEIGHT):
        t = y / (HEIGHT - 1)

        if t < 0.5:
            color = mix_color(
                BG_TOP,
                BG_MIDDLE,
                t * 2
            )
        else:
            color = mix_color(
                BG_MIDDLE,
                BG_BOTTOM,
                (t - 0.5) * 2
            )

        draw.line(
            (0, y, WIDTH, y),
            fill=color
        )

    # Fixed warm ambient light.
    glow = Image.new(
        "RGBA",
        (WIDTH, HEIGHT),
        (0, 0, 0, 0)
    )

    gd = ImageDraw.Draw(glow)

    gd.ellipse(
        (380, 100, 1350, 960),
        fill=(255, 229, 218, 70)
    )

    glow = glow.filter(
        ImageFilter.GaussianBlur(170)
    )

    image = Image.alpha_composite(
        image.convert("RGBA"),
        glow
    )

    # Soft fixed horizontal grounding light.
    floor = Image.new(
        "RGBA",
        (WIDTH, HEIGHT),
        (0, 0, 0, 0)
    )

    fd = ImageDraw.Draw(floor)

    fd.ellipse(
        (280, 705, 1390, 835),
        fill=(255, 229, 208, 110)
    )

    floor = floor.filter(
        ImageFilter.GaussianBlur(65)
    )

    return Image.alpha_composite(
        image,
        floor
    )


BACKGROUND = make_background()

# ============================================================
# DRAWING HELPERS
# ============================================================

def shadow_layer(box, blur=20, alpha=65):
    layer = Image.new(
        "RGBA",
        (WIDTH, HEIGHT),
        (0, 0, 0, 0)
    )

    d = ImageDraw.Draw(layer)

    d.ellipse(
        box,
        fill=(70, 36, 57, alpha)
    )

    return layer.filter(
        ImageFilter.GaussianBlur(blur)
    )


def composite_with_opacity(base, overlay, opacity):
    opacity = clamp(opacity)

    if opacity <= 0:
        return base

    if opacity >= 1:
        return Image.alpha_composite(base, overlay)

    adjusted = overlay.copy()
    alpha = adjusted.getchannel("A").point(
        lambda a: round(a * opacity)
    )
    adjusted.putalpha(alpha)

    return Image.alpha_composite(base, adjusted)


# ============================================================
# ENVELOPE
#
# One consistent geometry.
# No wax seal.
# No decorative patterns.
# ============================================================

def draw_envelope(frame):
    layer = Image.new(
        "RGBA",
        (WIDTH, HEIGHT),
        (0, 0, 0, 0)
    )

    d = ImageDraw.Draw(layer)

    arrival = phase(frame, 36, 80, ease_out)
    opening = phase(frame, 116, 155)

    # Envelope gradually moves upward into place.
    offset_y = round(
        lerp(185, 0, arrival)
    )

    left = 475
    right = 1197
    top = 374 + offset_y
    bottom = 745 + offset_y

    center_x = (left + right) / 2

    # Rear envelope body.
    d.rounded_rectangle(
        (left, top, right, bottom),
        radius=8,
        fill=ENVELOPE_DARK
    )

    # Open flap points upward.
    open_tip = top - 245

    # Closed flap points downward.
    closed_tip = top + 205

    tip_y = lerp(
        closed_tip,
        open_tip,
        opening
    )

    # Rear triangular flap.
    # Becomes visible above envelope when opened.
    if opening > 0.001:
        d.polygon(
            [
                (left, top),
                (center_x, tip_y),
                (right, top)
            ],
            fill=ENVELOPE_LIGHT
        )

        d.line(
            [
                (left, top),
                (center_x, tip_y),
                (right, top)
            ],
            fill=ENVELOPE_DARK,
            width=3
        )

    # The card will be composited before the
    # front pocket in the main frame renderer.

    return layer, (
        left,
        top,
        right,
        bottom,
        center_x,
        tip_y,
        opening,
    )


def draw_envelope_front(frame, geo):
    layer = Image.new(
        "RGBA",
        (WIDTH, HEIGHT),
        (0, 0, 0, 0)
    )

    d = ImageDraw.Draw(layer)

    left, top, right, bottom, cx, tip, opening = geo

    pocket_top = top + 105

    # Front pocket panel.
    d.polygon(
        [
            (left, pocket_top),
            (cx, top + 245),
            (right, pocket_top),
            (right, bottom),
            (left, bottom)
        ],
        fill=ENVELOPE
    )

    # Fold lines.
    d.line(
        [(left, pocket_top), (cx, top + 245)],
        fill=ENVELOPE_LIGHT,
        width=2
    )

    d.line(
        [(right, pocket_top), (cx, top + 245)],
        fill=ENVELOPE_LIGHT,
        width=2
    )

    d.line(
        [(left, bottom), (cx, top + 245)],
        fill=ENVELOPE_DARK,
        width=2
    )

    d.line(
        [(right, bottom), (cx, top + 245)],
        fill=ENVELOPE_DARK,
        width=2
    )

    # Closed triangular flap overlays the pocket.
    if opening < 1:
        flap = Image.new(
            "RGBA",
            (WIDTH, HEIGHT),
            (0, 0, 0, 0)
        )

        f = ImageDraw.Draw(flap)

        f.polygon(
            [
                (left, top),
                (right, top),
                (cx, tip)
            ],
            fill=ENVELOPE_LIGHT
        )

        f.line(
            [
                (left, top),
                (cx, tip),
                (right, top)
            ],
            fill=ENVELOPE_DARK,
            width=2
        )

        # Fade the downward-facing flap while
        # it rotates toward the open position.
        if opening < 0.45:
            layer = Image.alpha_composite(
                layer,
                flap
            )

    return layer


# ============================================================
# DARK INVITATION CARD
#
# The card is a consistent rectangle.
# Its dimensions and position change smoothly.
# ============================================================

def draw_invitation(frame):
    layer = Image.new(
        "RGBA",
        (WIDTH, HEIGHT),
        (0, 0, 0, 0)
    )

    d = ImageDraw.Draw(layer)

    emergence = phase(
        frame, 156, 210,
        ease_out
    )

    expansion = phase(
        frame, 211, 255
    )

    settle = phase(
        frame, 256, 280
    )

    # Card begins inside envelope.
    # It rises and then expands toward its
    # final HTML-aligned dimensions.

    card_w = lerp(
        570,
        1170,
        expansion
    )

    card_h = lerp(
        315,
        565,
        expansion
    )

    center_x = WIDTH / 2

    initial_cy = 585
    emerging_cy = 430

    center_y = lerp(
        initial_cy,
        emerging_cy,
        emergence
    )

    center_y = lerp(
        center_y,
        HEIGHT / 2,
        expansion
    )

    center_y = lerp(
        center_y,
        HEIGHT / 2,
        settle
    )

    left = round(center_x - card_w / 2)
    top = round(center_y - card_h / 2)

    right = round(center_x + card_w / 2)
    bottom = round(center_y + card_h / 2)

    # Card base.
    d.rounded_rectangle(
        (left, top, right, bottom),
        radius=22,
        fill=AUBERGINE,
        outline=BURGUNDY,
        width=6
    )

    # Subtle burgundy side panel.
    accent = round(card_w * 0.24)

    d.rounded_rectangle(
        (
            right - accent,
            top + 7,
            right - 7,
            bottom - 7
        ),
        radius=15,
        fill=(68, 31, 47)
    )

    # Minimal border.
    margin = max(10, round(card_w * 0.02))

    d.rounded_rectangle(
        (
            left + margin,
            top + margin,
            right - margin,
            bottom - margin
        ),
        radius=15,
        outline=DUSTY_ROSE,
        width=2
    )

    # Small terracotta accent near top.
    d.line(
        (
            left + margin + 25,
            top + margin + 26,
            left + margin + 105,
            top + margin + 26
        ),
        fill=TERRACOTTA,
        width=3
    )

    # Keep center free from baked contact text.
    # The actual HTML will appear over this surface.

    opacity = emergence

    return layer, opacity


# ============================================================
# FRAME COMPOSITION
# ============================================================

def render_frame(frame):
    canvas = BACKGROUND.copy()

    arrival = phase(
        frame, 36, 80, ease_out
    )

    fade_envelope = 1 - phase(
        frame, 240, 280
    )

    envelope, geo = draw_envelope(frame)
    front = draw_envelope_front(frame, geo)

    # Fixed-direction ground shadow.
    shadow_alpha = arrival * fade_envelope

    shadow = shadow_layer(
        (400, 710, 1270, 815),
        blur=35,
        alpha=70
    )

    canvas = composite_with_opacity(
        canvas,
        shadow,
        shadow_alpha
    )

    canvas = composite_with_opacity(
        canvas,
        envelope,
        arrival * fade_envelope
    )

    card, card_opacity = draw_invitation(frame)

    # During the initial emergence, the invitation
    # sits behind the front pocket.
    canvas = composite_with_opacity(
        canvas,
        card,
        card_opacity
    )

    canvas = composite_with_opacity(
        canvas,
        front,
        arrival * fade_envelope
    )

    # Once the card expands, redraw it above
    # the receding envelope.
    if frame >= 211:
        front_card_alpha = phase(
            frame, 211, 245
        )

        canvas = composite_with_opacity(
            canvas,
            card,
            front_card_alpha
        )

    return canvas.convert("RGB")


# ============================================================
# FRAME EXPORT
# ============================================================

print("Generating Signal Vault V2...")

for frame in range(1, FRAME_COUNT + 1):
    image = render_frame(frame)

    path = FRAMES / f"frame_{frame:04d}.webp"

    image.save(
        path,
        "WEBP",
        quality=84,
        method=4
    )

    if frame % 25 == 0:
        print(f"Exported {frame}/{FRAME_COUNT}")

# ============================================================
# CONTACT SHEET
# ============================================================

PREVIEW_FRAMES = [
    1, 35, 70, 100,
    130, 155, 180, 210,
    235, 255, 280, 300
]

THUMB_W = 418
THUMB_H = 235

sheet = Image.new(
    "RGB",
    (THUMB_W * 4, THUMB_H * 3),
    (244, 231, 235)
)

for index, frame in enumerate(PREVIEW_FRAMES):
    image = Image.open(
        FRAMES / f"frame_{frame:04d}.webp"
    ).convert("RGB")

    image = image.resize(
        (THUMB_W, THUMB_H),
        Image.Resampling.LANCZOS
    )

    x = (index % 4) * THUMB_W
    y = (index // 4) * THUMB_H

    sheet.paste(image, (x, y))

sheet.save(
    ROOT / "preview_contact_sheet.jpg",
    quality=92
)

# ============================================================
# METADATA
# ============================================================

metadata = {
    "name": "Signal Vault Cinematic V2",
    "frame_count": FRAME_COUNT,
    "width": WIDTH,
    "height": HEIGHT,
    "format": "webp",
    "filename_pattern": "frame_%04d.webp",
    "first_frame": "frame_0001.webp",
    "last_frame": "frame_0300.webp",
    "background": "fixed blush-lilac gradient",
    "envelope": "minimal dusty rose, no wax seal",
    "invitation": "aubergine and burgundy",
    "animation_type": "procedural 2D",
    "html_handoff": "after frame 300"
}

(ROOT / "README.json").write_text(
    json.dumps(metadata, indent=2),
    encoding="utf-8"
)

# ============================================================
# ZIP PACKAGING
# ============================================================

with zipfile.ZipFile(
    OUTPUT_ZIP,
    "w",
    compression=zipfile.ZIP_DEFLATED,
    compresslevel=5
) as archive:

    for path in sorted(ROOT.rglob("*")):
        if path.is_file():
            archive.write(
                path,
                path.relative_to(ROOT.parent)
            )

# ============================================================
# VALIDATION
# ============================================================

generated = sorted(
    FRAMES.glob("frame_*.webp")
)

assert len(generated) == FRAME_COUNT, (
    f"Expected {FRAME_COUNT} frames, "
    f"found {len(generated)}"
)

for path in generated:
    with Image.open(path) as image:
        assert image.size == (WIDTH, HEIGHT), (
            f"Invalid dimensions: {path}"
        )

print()
print("SIGNAL VAULT V2 COMPLETE")
print("Frames:", len(generated))
print("Resolution:", WIDTH, "x", HEIGHT)
print("Preview:", ROOT / "preview_contact_sheet.jpg")
print("ZIP:", OUTPUT_ZIP.resolve())
