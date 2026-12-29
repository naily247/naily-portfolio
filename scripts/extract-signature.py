from pathlib import Path
import json

import cv2
import numpy as np
from PIL import Image


ROOT = Path(__file__).resolve().parent.parent

SOURCE = (
    ROOT
    / "public"
    / "images"
    / "naily-signature-ink-v2.png"
)

OUTPUT = (
    ROOT
    / "src"
    / "components"
    / "sections"
    / "hero"
    / "signature-contours.json"
)

ALPHA_THRESHOLD = 128
SIMPLIFICATION = 0.35
MIN_CONTOUR_AREA = 3.0


if not SOURCE.exists():
    raise FileNotFoundError(
        f"Signature source not found: {SOURCE}"
    )


image = Image.open(SOURCE).convert("RGBA")

rgba = np.asarray(image)

alpha = rgba[:, :, 3]

mask = np.where(
    alpha >= ALPHA_THRESHOLD,
    255,
    0
).astype(np.uint8)


# ========================================================
# CUSTOM CALLIGRAPHIC REFINEMENT
# Capital A -> lowercase s
#
# Preserve all other original handwriting.
# ========================================================

CONNECT_A_TO_S = True

if CONNECT_A_TO_S:

    p0 = np.array(
        [1026.0, 483.0]
    )

    p1 = np.array(
        [1020.0, 515.0]
    )

    p2 = np.array(
        [1100.0, 345.0]
    )

    p3 = np.array(
        [1154.0, 333.0]
    )

    previous = None

    for t in np.linspace(0.0, 1.0, 160):

        u = 1.0 - t

        point = (
            u ** 3 * p0
            + 3 * u ** 2 * t * p1
            + 3 * u * t ** 2 * p2
            + t ** 3 * p3
        )

        current = tuple(
            np.rint(point).astype(int)
        )

        # Gently vary the stroke weight
        # to match the existing handwriting.

        thickness = int(
            round(
                8.0 - 1.5 * np.sin(np.pi * t)
            )
        )

        if previous is not None:

            cv2.line(
                mask,
                previous,
                current,
                255,
                thickness,
                cv2.LINE_8
            )

        previous = current

# ========================================================
# CUSTOM CALLIGRAPHIC REFINEMENT
# Capital N -> lowercase a
# ========================================================

CONNECT_N_TO_A = True

if CONNECT_N_TO_A:

    p0 = np.array(
        [349.0, 434.0]
    )

    p1 = np.array(
        [372.0, 439.0]
    )

    p2 = np.array(
        [422.0, 311.0]
    )

    p3 = np.array(
        [482.0, 343.0]
    )

    previous = None

    for t in np.linspace(0.0, 1.0, 200):

        u = 1.0 - t

        point = (
            u ** 3 * p0
            + 3 * u ** 2 * t * p1
            + 3 * u * t ** 2 * p2
            + t ** 3 * p3
        )

        current = tuple(
            np.rint(point).astype(int)
        )

        thickness = int(
            round(
                8.0 - 2.0 * np.sin(np.pi * t)
            )
        )

        if previous is not None:

            cv2.line(
                mask,
                previous,
                current,
                255,
                thickness,
                cv2.LINE_8
            )

        previous = current

# Find the actual visible handwriting bounds.

ys, xs = np.where(mask > 0)

if len(xs) == 0:
    raise ValueError(
        "No visible signature pixels found."
    )

left = int(xs.min())
right = int(xs.max())

top = int(ys.min())
bottom = int(ys.max())

width = right - left + 1
height = bottom - top + 1


# RETR_CCOMP preserves exterior contours
# and the interior holes within handwriting loops.

contours, hierarchy = cv2.findContours(
    mask,
    cv2.RETR_CCOMP,
    cv2.CHAIN_APPROX_NONE
)

if hierarchy is None:
    raise ValueError(
        "No signature contours detected."
    )

hierarchy = hierarchy[0]


def convert_contour(contour):

    simplified = cv2.approxPolyDP(
        contour,
        SIMPLIFICATION,
        True
    )

    points = simplified.reshape(-1, 2)

    return [
        [
            round(float(x - left), 3),
            round(float(y - top), 3)
        ]
        for x, y in points
    ]


components = []

for index, contour in enumerate(contours):

    parent = int(hierarchy[index][3])

    if parent != -1:
        continue

    area = cv2.contourArea(contour)

    if area < MIN_CONTOUR_AREA:
        continue

    outline = convert_contour(contour)

    if len(outline) < 3:
        continue

    holes = []

    child = int(hierarchy[index][2])

    while child != -1:

        hole_area = cv2.contourArea(
            contours[child]
        )

        if hole_area >= MIN_CONTOUR_AREA:

            hole = convert_contour(
                contours[child]
            )

            if len(hole) >= 3:
                holes.append(hole)

        child = int(hierarchy[child][0])

    components.append({
        "outline": outline,
        "holes": holes
    })


data = {
    "source": SOURCE.name,

    "sourceWidth": image.width,
    "sourceHeight": image.height,

    "bounds": {
        "left": left,
        "top": top,
        "width": width,
        "height": height
    },

    "components": components
}


OUTPUT.parent.mkdir(
    parents=True,
    exist_ok=True
)

OUTPUT.write_text(
    json.dumps(
        data,
        separators=(",", ":")
    ),
    encoding="utf-8"
)


point_count = sum(
    len(component["outline"])
    + sum(
        len(hole)
        for hole in component["holes"]
    )
    for component in components
)


print()
print("SIGNATURE EXTRACTION COMPLETE")
print("=" * 42)
print(f"Source: {SOURCE.name}")
print(f"Resolution: {image.width} x {image.height}")
print(f"Visible bounds: {width} x {height}")
print(f"Components: {len(components)}")
print(f"Contour points: {point_count}")
print(f"Output: {OUTPUT}")
print()