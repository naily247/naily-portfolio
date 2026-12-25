import heapq
import json
import math
import re
from pathlib import Path

import cv2
import numpy as np


ROOT = Path(__file__).resolve().parents[1]

HERO = ROOT / "src/components/sections/hero"

CONTOURS = HERO / "signature-contours.json"

REFERENCE = (
    ROOT / "src/app/autograph-path-preview/page.tsx"
)

OUTPUT = HERO / "autograph-trajectories.json"

GUIDE = ROOT / "public/images/autograph-calibration.png"


# =========================================================
# LOAD THE APPROVED SIGNATURE GEOMETRY
# =========================================================

data = json.loads(CONTOURS.read_text())

bounds = data["bounds"]

width = bounds["width"]
height = bounds["height"]

left = bounds["left"]
top = bounds["top"]

mask = np.zeros(
    (height, width),
    dtype=np.uint8,
)


def polygon(points):
    return np.asarray(
        points,
        dtype=np.float32,
    ).round().astype(np.int32).reshape(-1, 1, 2)


for component in data["components"]:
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


# =========================================================
# EXTRACT EXISTING HANDWRITING WAYPOINTS
# =========================================================

source = REFERENCE.read_text()

definitions = [
    ("NAILY_PATH", "Naily"),
    ("ASHVITHA_PATH", "Ashvitha"),
    ("NAILY_I_DOT", "Naily i dot"),
    ("A_CROSSBAR", "A crossbar"),
    ("ASHVITHA_I_DOT", "Ashvitha i dot"),
    ("T_CROSSBAR", "t crossbar"),
]


def read_reference_points(name):
    match = re.search(
        rf"const\s+{name}\s*:\s*Coordinate\[\]"
        rf"\s*=\s*\[(.*?)\];",
        source,
        re.S,
    )

    if not match:
        raise RuntimeError(
            f"Cannot locate {name}"
        )

    pairs = re.findall(
        r"\[\s*(-?\d+(?:\.\d+)?)"
        r"\s*,\s*(-?\d+(?:\.\d+)?)\s*\]",
        match.group(1),
    )

    return np.asarray([
        [
            (float(x) - 38) / 1182 * 1851 - left,
            (float(y) - 272) / 543 * 850 - top,
        ]
        for x, y in pairs
    ], dtype=np.float32)


# =========================================================
# CALCULATE INK INTERIOR DISTANCE
# =========================================================

distance_field = cv2.distanceTransform(
    mask,
    cv2.DIST_L2,
    5,
)


# =========================================================
# DENSE TRAJECTORY SAMPLING
# =========================================================

def densify(points, spacing=1.5):
    result = [points[0]]

    for a, b in zip(points[:-1], points[1:]):
        length = float(np.linalg.norm(b - a))

        steps = max(
            1,
            math.ceil(length / spacing),
        )

        for step in range(1, steps + 1):
            t = step / steps

            result.append(
                a + (b - a) * t
            )

    return np.asarray(
        result,
        dtype=np.float32,
    )


# =========================================================
# CONNECTED CENTRELINE-AWARE STROKE ROUTING
# =========================================================

NEIGHBOURS = [
    (-1, 0, 1.0),
    (1, 0, 1.0),
    (0, -1, 1.0),
    (0, 1, 1.0),
    (-1, -1, math.sqrt(2)),
    (1, -1, math.sqrt(2)),
    (-1, 1, math.sqrt(2)),
    (1, 1, math.sqrt(2)),
]


def snap_to_ink(point, radius=32):
    x, y = map(float, point)

    x0 = max(0, int(x - radius))
    x1 = min(width, int(x + radius + 1))

    y0 = max(0, int(y - radius))
    y1 = min(height, int(y + radius + 1))

    patch = mask[y0:y1, x0:x1]

    yy, xx = np.nonzero(patch)

    if not len(xx):
        raise RuntimeError(
            f"No nearby ink at {point.tolist()}"
        )

    xx = xx + x0
    yy = yy + y0

    displacement = np.hypot(
        xx - x,
        yy - y,
    )

    interior = distance_field[yy, xx]

    # Prefer the stroke interior while retaining
    # the original handwriting waypoint.

    score = (
        displacement
        - np.minimum(interior, 7) * 0.85
    )

    index = int(np.argmin(score))

    return (
        int(xx[index]),
        int(yy[index]),
    )


def segment_distance(x, y, a, b):
    ax, ay = a
    bx, by = b

    dx = bx - ax
    dy = by - ay

    denominator = dx * dx + dy * dy

    if denominator < 1e-9:
        return math.hypot(
            x - ax,
            y - ay,
        )

    t = (
        (x - ax) * dx
        + (y - ay) * dy
    ) / denominator

    t = max(0.0, min(1.0, t))

    return math.hypot(
        x - (ax + dx * t),
        y - (ay + dy * t),
    )


def route_inside_ink(
    start,
    end,
    reference_a,
    reference_b,
    margin=40,
):
    if start == end:
        return [start]

    sx, sy = start
    ex, ey = end

    x0 = max(
        0,
        min(sx, ex) - margin,
    )

    x1 = min(
        width - 1,
        max(sx, ex) + margin,
    )

    y0 = max(
        0,
        min(sy, ey) - margin,
    )

    y1 = min(
        height - 1,
        max(sy, ey) + margin,
    )

    def heuristic(point):
        return math.hypot(
            point[0] - ex,
            point[1] - ey,
        )

    queue = [
        (
            heuristic(start),
            0.0,
            start,
        )
    ]

    costs = {
        start: 0.0,
    }

    previous = {}

    while queue:
        _, current_cost, current = (
            heapq.heappop(queue)
        )

        if current_cost > costs.get(
            current,
            float("inf"),
        ):
            continue

        if current == end:
            path = [current]

            while current in previous:
                current = previous[current]
                path.append(current)

            path.reverse()

            return path

        cx, cy = current

        for dx, dy, step_length in NEIGHBOURS:
            nx = cx + dx
            ny = cy + dy

            if not (
                x0 <= nx <= x1
                and y0 <= ny <= y1
            ):
                continue

            # Never travel through empty space.

            if mask[ny, nx] == 0:
                continue

            # Prevent diagonal corner-cutting.

            if dx != 0 and dy != 0:
                if (
                    mask[cy, nx] == 0
                    or mask[ny, cx] == 0
                ):
                    continue

            next_point = (nx, ny)

            interior = float(
                distance_field[ny, nx]
            )

            # Prefer the middle of the ink stroke.

            centre_penalty = (
                2.5 / (interior + 0.5)
            )

            # Prefer the original handwriting
            # direction over unrelated branches.

            deviation = segment_distance(
                nx,
                ny,
                reference_a,
                reference_b,
            )

            reference_penalty = (
                0.055 * deviation
            )

            movement_cost = step_length * (
                1.0
                + centre_penalty
                + reference_penalty
            )

            next_cost = (
                current_cost
                + movement_cost
            )

            if next_cost >= costs.get(
                next_point,
                float("inf"),
            ):
                continue

            costs[next_point] = next_cost

            previous[next_point] = current

            heapq.heappush(
                queue,
                (
                    next_cost
                    + heuristic(next_point),

                    next_cost,

                    next_point,
                ),
            )

    return None


def trajectory_length(points):
    if len(points) < 2:
        return 0.0

    return float(
        np.linalg.norm(
            np.diff(points, axis=0),
            axis=1,
        ).sum()
    )


def calibrate_connected(
    original,
    stroke_name,
):
    # Use the original ordered waypoints.
    # Do not independently snap thousands
    # of interpolated samples.

    anchors = [
        snap_to_ink(point)
        for point in original
    ]

    result = [anchors[0]]

    suspicious_segments = []

    for index in range(
        len(anchors) - 1
    ):
        start = anchors[index]
        end = anchors[index + 1]

        if start == end:
            continue

        reference_a = original[index]

        reference_b = original[index + 1]

        route = None

        # Gradually expand the search corridor.
        # Never fall back to a straight line
        # through empty space.

        for margin in (
            24,
            48,
            96,
            192,
        ):
            route = route_inside_ink(
                start,
                end,
                reference_a,
                reference_b,
                margin=margin,
            )

            if route is not None:
                break

        if route is None:
            raise RuntimeError(
                f"{stroke_name}: "
                f"no connected ink route "
                f"between waypoints "
                f"{index} and {index + 1}. "
                f"Start={start}, End={end}"
            )

        route_array = np.asarray(
            route,
            dtype=np.float32,
        )

        route_length = trajectory_length(
            route_array
        )

        direct_length = math.hypot(
            end[0] - start[0],
            end[1] - start[1],
        )

        # Long detours may indicate an incorrect
        # branch selection at an intersection.

        if route_length > max(
            direct_length * 2.5,
            direct_length + 18,
        ):
            suspicious_segments.append({
                "fromWaypoint": index,
                "toWaypoint": index + 1,
                "start": list(start),
                "end": list(end),
                "routeLength": round(
                    route_length,
                    2,
                ),
                "directLength": round(
                    direct_length,
                    2,
                ),
            })

        # Preserve retracing and writing order.
        # Remove only the shared segment endpoint.

        result.extend(route[1:])

    return (
        np.asarray(
            result,
            dtype=np.float32,
        ),
        suspicious_segments,
    )

# =========================================================
# CALIBRATE ALL SIX ORDERED STROKES
# =========================================================

strokes = []

guide = np.full(
    (height, width, 3),
    (224, 232, 242),
    dtype=np.uint8,
)

guide[mask > 0] = (90, 85, 92)

colors = [
    (60, 140, 230),
    (150, 180, 45),
    (180, 70, 180),
    (30, 180, 230),
    (230, 150, 40),
    (90, 70, 230),
]

for index, (constant, name) in enumerate(definitions):
    original = read_reference_points(constant)

    print(f"Calibrating {name}...")

    suspicious_segments = []

    if index < 2:
        # Main cursive strokes require
        # connected pathfinding.

        corrected, suspicious_segments = (
            calibrate_connected(
                original,
                name,
            )
        )

    else:
        # Preserve the existing finishing strokes.
        # All four passed the earlier validation.

        dense = densify(original)

        corrected = np.asarray([
            snap_to_ink(point)
            for point in dense
        ], dtype=np.float32)

    # Remove consecutive duplicate points only.
    # Never remove non-consecutive retracing.

    keep = np.ones(
        len(corrected),
        dtype=bool,
    )

    keep[1:] = np.any(
        np.diff(
            corrected,
            axis=0,
        ) != 0,
        axis=1,
    )

    corrected = corrected[keep]

    verification = densify(
        corrected,
        spacing=0.25,
    )

    vx = np.rint(
        verification[:, 0]
    ).astype(int)

    vy = np.rint(
        verification[:, 1]
    ).astype(int)

    valid = (
        (vx >= 0)
        & (vx < width)
        & (vy >= 0)
        & (vy < height)
    )

    outside = int(
        np.count_nonzero(~valid)
    )

    outside += int(
        np.count_nonzero(
            mask[
                vy[valid],
                vx[valid],
            ] == 0
        )
    )

    length = trajectory_length(
        corrected
    )

    strokes.append({
        "name": name,

        "length": round(
            length,
            3,
        ),

        "outsideSamples": outside,

        "suspiciousSegments":
            suspicious_segments,

        "points": [
            [
                round(float(x), 2),
                round(float(y), 2),
            ]
            for x, y in corrected
        ],
    })

    cv2.polylines(
        guide,
        [
            corrected.round()
            .astype(np.int32)
            .reshape(-1, 1, 2)
        ],
        False,
        colors[index],
        2,
        cv2.LINE_AA,
    )

    # Filled circle = stroke beginning.

    cv2.circle(
        guide,
        tuple(
            corrected[0].astype(int)
        ),
        5,
        colors[index],
        -1,
    )

    # Outlined circle = stroke ending.

    cv2.circle(
        guide,
        tuple(
            corrected[-1].astype(int)
        ),
        5,
        colors[index],
        1,
        cv2.LINE_AA,
    )

    # Highlight potentially incorrect
    # branch selections for inspection.

    for segment in suspicious_segments:
        cv2.circle(
            guide,
            tuple(segment["start"]),
            10,
            (30, 30, 230),
            1,
            cv2.LINE_AA,
        )

    print(
        f"{name}: "
        f"{len(corrected)} points | "
        f"length={length:.1f} | "
        f"outside samples={outside} | "
        f"detours={len(suspicious_segments)}"
    )

# =========================================================
# EXPORT CALIBRATION DATA
# =========================================================

result = {
    "version": 2,
    "coordinateSystem": "signature-local-pixels",
    "bounds": bounds,
    "modelWidth": 10,
    "strokes": strokes,
}

OUTPUT.write_text(
    json.dumps(result, indent=2)
)

cv2.imwrite(
    str(GUIDE),
    guide,
)

print()
print(f"Trajectory data: {OUTPUT}")
print(f"Visual guide: {GUIDE}")

total_outside = sum(
    s["outsideSamples"]
    for s in strokes
)

total_detours = sum(
    len(s["suspiciousSegments"])
    for s in strokes
)

print()
print("=" * 55)
print("AUTOGRAPH CALIBRATION V2")
print("=" * 55)

print(
    f"Outside ink samples: "
    f"{total_outside}"
)

print(
    f"Suspicious detours: "
    f"{total_detours}"
)

if total_outside == 0:
    print(
        "PASS: All sampled trajectories "
        "remain inside the ink."
    )
else:
    print(
        "WARNING: Some trajectory samples "
        "remain outside the ink."
    )

if total_detours > 0:
    print(
        "REVIEW: Inspect red circles "
        "for possible incorrect branches."
    )
else:
    print(
        "No excessive detours detected."
    )

print(
    "Visual writing-order approval "
    "is still required."
)