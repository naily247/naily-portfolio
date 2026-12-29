import json
import math
from pathlib import Path

import cv2
import numpy as np


ROOT = Path(__file__).resolve().parents[1]

HERO = ROOT / "src/components/sections/hero"

TRAJECTORIES = HERO / "autograph-trajectories.json"
CONTOURS = HERO / "signature-contours.json"

OUTPUT = ROOT / "public/images/autograph-reveal-times.png"

PAD = 8
MAX_TIME = 65535

EXPECTED_ORDER = [
    "Naily",
    "Ashvitha",
    "Naily i dot",
    "A crossbar",
    "Ashvitha i dot",
    "t crossbar",
]


# =========================================================
# APPROVED GEOMETRY AND CALIBRATED TRAJECTORIES
# =========================================================

data = json.loads(TRAJECTORIES.read_text())
contours = json.loads(CONTOURS.read_text())

bounds = contours["bounds"]

width = int(bounds["width"])
height = int(bounds["height"])

texture_width = width + PAD * 2
texture_height = height + PAD * 2

if data["bounds"] != bounds:
    raise RuntimeError(
        "Trajectory and signature coordinate systems differ."
    )

strokes = data["strokes"]

if [stroke["name"] for stroke in strokes] != EXPECTED_ORDER:
    raise RuntimeError("Unexpected handwriting stroke order.")

for stroke in strokes:
    if stroke.get("outsideSamples", 0) != 0:
        raise RuntimeError(
            f"Uncalibrated trajectory: {stroke['name']}"
        )


# =========================================================
# EXACT ARC-LENGTH CALCULATION
# =========================================================

prepared = []

for stroke in strokes:

    points = np.asarray(
        stroke["points"],
        dtype=np.float64,
    )

    if len(points) < 2:
        raise RuntimeError(
            f"Invalid stroke: {stroke['name']}"
        )

    segment_lengths = np.linalg.norm(
        np.diff(points, axis=0),
        axis=1,
    )

    cumulative = np.concatenate(
        ([0.0], np.cumsum(segment_lengths))
    )

    length = float(cumulative[-1])

    if length <= 0:
        raise RuntimeError(
            f"Zero-length stroke: {stroke['name']}"
        )

    prepared.append({
        "name": stroke["name"],
        "points": points,
        "cumulative": cumulative,
        "length": length,
    })

total_length = sum(
    stroke["length"]
    for stroke in prepared
)


# =========================================================
# CHRONOLOGICAL SEEDS
#
# Every trajectory sample receives the moment at which
# the nib first visits that location.
# =========================================================

seed_times = np.full(
    (texture_height, texture_width),
    MAX_TIME + 1,
    dtype=np.uint32,
)

offset = 0.0

for stroke in prepared:

    length = stroke["length"]
    points = stroke["points"]
    cumulative = stroke["cumulative"]

    samples = np.linspace(
        0.0,
        length,
        max(2, math.ceil(length / 0.35) + 1),
    )

    x = np.interp(samples, cumulative, points[:, 0])
    y = np.interp(samples, cumulative, points[:, 1])

    xx = np.rint(x).astype(np.int32) + PAD
    yy = np.rint(y).astype(np.int32) + PAD

    if (
        np.any(xx < 0)
        or np.any(xx >= texture_width)
        or np.any(yy < 0)
        or np.any(yy >= texture_height)
    ):
        raise RuntimeError(
            f"Trajectory outside texture: {stroke['name']}"
        )

    times = np.rint(
        (offset + samples)
        / total_length
        * MAX_TIME
    ).astype(np.uint32)

    # Repeated visits do not erase previous handwriting.

    np.minimum.at(
        seed_times,
        (yy, xx),
        times,
    )

    print(
        f"{stroke['name']}: "
        f"{length:.2f}px | "
        f"{len(samples)} samples"
    )

    offset += length


# =========================================================
# PROPAGATE REVEAL TIMES ACROSS THE STROKE WIDTH
#
# This maps the entire metallic surface to its nearest
# sampled writing location, including bevel margins.
# =========================================================

seed_pixels = seed_times <= MAX_TIME

distance_input = np.where(
    seed_pixels,
    0,
    255,
).astype(np.uint8)

distance, labels = cv2.distanceTransformWithLabels(
    distance_input,
    cv2.DIST_L2,
    5,
    labelType=cv2.DIST_LABEL_PIXEL,
)

lookup = np.full(
    int(labels.max()) + 1,
    MAX_TIME,
    dtype=np.uint16,
)

lookup[labels[seed_pixels]] = (
    seed_times[seed_pixels].astype(np.uint16)
)

arrival_times = lookup[labels]


# =========================================================
# VALIDATE COVERAGE OF THE ORIGINAL SIGNATURE
# =========================================================

mask = np.zeros(
    (height, width),
    dtype=np.uint8,
)


def polygon(points):
    return (
        np.asarray(points, dtype=np.float32)
        .round()
        .astype(np.int32)
        .reshape(-1, 1, 2)
    )


for component in contours["components"]:

    cv2.fillPoly(
        mask,
        [polygon(component["outline"])],
        255,
    )

    for hole in component["holes"]:

        cv2.fillPoly(
            mask,
            [polygon(hole)],
            0,
        )

ink_distances = distance[
    PAD:PAD + height,
    PAD:PAD + width,
][mask > 0]


# =========================================================
# EXPORT 16-BIT REVEAL TIMES INTO RGB CHANNELS
#
# R = high byte
# G = low byte
# B = unused
#
# The shader reconstructs the original value.
# =========================================================

encoded = np.zeros(
    (texture_height, texture_width, 3),
    dtype=np.uint8,
)

# OpenCV uses BGR channel ordering.

encoded[:, :, 2] = (
    arrival_times >> 8
).astype(np.uint8)

encoded[:, :, 1] = (
    arrival_times & 255
).astype(np.uint8)

OUTPUT.parent.mkdir(
    parents=True,
    exist_ok=True,
)

if not cv2.imwrite(str(OUTPUT), encoded):
    raise RuntimeError("Could not write reveal texture.")

print()
print("AUTOGRAPH REVEAL FIELD GENERATED")
print("=" * 44)
print(f"Texture: {texture_width} x {texture_height}")
print(f"Total writing length: {total_length:.1f}px")
print(f"Mean ink distance: {ink_distances.mean():.2f}px")
print(f"95th percentile: {np.percentile(ink_distances, 95):.2f}px")
print(f"Maximum ink distance: {ink_distances.max():.2f}px")
print(f"Output: {OUTPUT}")
print()