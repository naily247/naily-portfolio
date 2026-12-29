import * as THREE from 'three';

/* ============================================================
   AETHER & ALLOY — PRECISION ROBOTIC EXTRACTION SYSTEM

   Two independently articulated metallic robotic mechanisms.

   Armoured servo housing
   Precision telescopic transmission
   Titanium guide rails
   Mechanical wrist bearing
   Forged articulated fingers
   Reinforced gripping pads

   Entirely driven by existing scroll progress.
   ============================================================ */

type Side = 'left' | 'right';

type Point = {
  x: number;
  y: number;
};

type PhysicalWord = {
  group: THREE.Group;
  bounds: THREE.Box3;
  contours: THREE.Vector2[][];
};

type Metal = THREE.MeshPhysicalMaterial;

type Part = THREE.Mesh<
  THREE.BufferGeometry,
  Metal
>;

/* ============================================================
   MOTION UTILITIES
   ============================================================ */

function clamp(value: number) {
  return Math.min(
    1,
    Math.max(0, value),
  );
}

function smoothstep(value: number) {
  const t = clamp(value);

  return t * t * (3 - 2 * t);
}

function interval(
  value: number,
  start: number,
  end: number,
) {
  return smoothstep(
    (value - start) /
      (end - start),
  );
}

function mix(
  from: number,
  to: number,
  t: number,
) {
  return from + (to - from) * t;
}

/* ============================================================
   PHYSICAL ALLOY MATERIALS
   ============================================================ */

function alloy(
  color: string,
  roughness = 0.21,
  intensity = 1.8,
) {
  return new THREE.MeshPhysicalMaterial({
    color,

    metalness: 1,

    roughness,

    clearcoat: 1,

    clearcoatRoughness: 0.12,

    envMapIntensity: intensity,
  });
}

function createMaterials(side: Side) {
  return {
    main: alloy(
      side === 'left'
        ? '#D6B985'
        : '#C47C50',
      0.23,
      2.0,
    ),

    polished: alloy(
      side === 'left'
        ? '#F2DBAE'
        : '#E7AA7F',
      0.16,
      2.3,
    ),

    titanium: alloy(
      '#CAD0D5',
      0.17,
      2.1,
    ),

    steel: alloy(
      '#888E96',
      0.24,
      1.8,
    ),

    graphite: alloy(
      '#393B40',
      0.32,
      1.2,
    ),

    recess: alloy(
      '#252427',
      0.38,
      1.1,
    ),

    rubber: new THREE.MeshPhysicalMaterial({
      color: '#302C2A',

      metalness: 0.12,

      roughness: 0.72,
    }),
  };
}

/* ============================================================
   PRECISION LATHE PROFILES

   Machined cylindrical geometry rather than plain pipes.
   ============================================================ */

function lathe(
  profile: [number, number][],
) {
  return new THREE.LatheGeometry(
    profile.map(
      ([radius, height]) =>
        new THREE.Vector2(
          radius,
          height,
        ),
    ),
    64,
  );
}

/* Armoured outer servo shell. */

function housingGeometry() {
  return lathe([
    [0.0, -0.50],
    [0.76, -0.50],
    [0.85, -0.485],
    [0.96, -0.44],
    [1.0, -0.39],

    [1.0, -0.26],
    [0.97, -0.23],

    [0.97, 0.23],

    [1.0, 0.26],
    [1.0, 0.39],

    [0.96, 0.44],
    [0.85, 0.485],
    [0.76, 0.50],

    [0.0, 0.50],
  ]);
}

/* Rounded metallic transmission shaft. */

function shaftGeometry() {
  return lathe([
    [0.0, -0.50],
    [0.80, -0.50],
    [0.95, -0.49],
    [1.0, -0.46],

    [1.0, 0.46],

    [0.95, 0.49],
    [0.80, 0.50],
    [0.0, 0.50],
  ]);
}

/* Reinforced bearing collar. */

function collarGeometry() {
  return lathe([
    [0.0, -0.50],

    [0.82, -0.50],
    [0.96, -0.44],
    [1.0, -0.31],

    [0.94, -0.20],
    [0.94, 0.20],

    [1.0, 0.31],
    [0.96, 0.44],
    [0.82, 0.50],

    [0.0, 0.50],
  ]);
}

/* ============================================================
   FORGED ARMOUR PLATE

   Rounded sculptural silhouette.
   Smooth bevels and controlled physical depth.
   ============================================================ */

function plateGeometry() {
  const shape = new THREE.Shape();

  shape.moveTo(-0.36, -0.46);

  shape.lineTo(0.36, -0.46);

  shape.quadraticCurveTo(
    0.5,
    -0.46,
    0.5,
    -0.22,
  );

  shape.lineTo(0.5, 0.22);

  shape.quadraticCurveTo(
    0.5,
    0.46,
    0.36,
    0.46,
  );

  shape.lineTo(-0.36, 0.46);

  shape.quadraticCurveTo(
    -0.5,
    0.46,
    -0.5,
    0.22,
  );

  shape.lineTo(-0.5, -0.22);

  shape.quadraticCurveTo(
    -0.5,
    -0.46,
    -0.36,
    -0.46,
  );

  shape.closePath();

  const geometry =
    new THREE.ExtrudeGeometry(
      shape,
      {
        depth: 0.50,

        bevelEnabled: true,

        bevelSize: 0.085,

        bevelThickness: 0.10,

        bevelSegments: 5,

        curveSegments: 20,

        steps: 1,
      },
    );

  geometry.translate(
    0,
    0,
    -0.25,
  );

  return geometry;
}

/* ============================================================
   FORGED ROBOTIC FINGER

   More substantial at the mechanical pivots.
   Slightly recessed central profile.
   ============================================================ */

function fingerGeometry() {
  const shape = new THREE.Shape();

  shape.moveTo(-0.49, -0.19);

  shape.bezierCurveTo(
    -0.53, -0.40,
    -0.39, -0.49,
    -0.23, -0.46,
  );

  shape.bezierCurveTo(
    -0.04, -0.40,
     0.12, -0.33,
     0.29, -0.37,
  );

  shape.bezierCurveTo(
    0.46, -0.42,
    0.51, -0.29,
    0.50, -0.13,
  );

  shape.lineTo(0.50, 0.13);

  shape.bezierCurveTo(
    0.51, 0.29,
    0.46, 0.42,
    0.29, 0.37,
  );

  shape.bezierCurveTo(
     0.12, 0.33,
    -0.04, 0.40,
    -0.23, 0.46,
  );

  shape.bezierCurveTo(
    -0.39, 0.49,
    -0.53, 0.40,
    -0.49, 0.19,
  );

  shape.closePath();

  const geometry = new THREE.ExtrudeGeometry(
    shape,
    {
      depth: 0.78,

      bevelEnabled: true,

      bevelSize: 0.13,

      bevelThickness: 0.17,

      bevelSegments: 8,

      curveSegments: 32,

      steps: 1,
    },
  );

  geometry.translate(
    0,
    0,
    -0.39,
  );

  geometry.computeVertexNormals();

  return geometry;
}

/* ============================================================
   CURVED MECHANICAL CABLE

   Routed beneath the armoured housing.
   ============================================================ */

function cableGeometry() {
  const curve =
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(
        0,
        -0.12,
        0,
      ),

      new THREE.Vector3(
        0.10,
        -0.31,
        0.025,
      ),

      new THREE.Vector3(
        0.38,
        -0.37,
        0.04,
      ),

      new THREE.Vector3(
        0.72,
        -0.35,
        0.02,
      ),

      new THREE.Vector3(
        0.94,
        -0.25,
        0,
      ),

      new THREE.Vector3(
        1,
        -0.12,
        0,
      ),
    ]);

  return new THREE.TubeGeometry(
    curve,

    32,

    0.025,

    12,

    false,
  );
}

/* ============================================================
   BUILD AN ENTIRE ROBOTIC ARM

   Geometry and materials are created once.

   During scrolling, only transforms are updated.
   ============================================================ */

export function createActuator(
  side: Side,
) {
  const group = new THREE.Group();

  /* ==========================================================
   JEWELLERY-GRADE ROBOTIC GRIPPER ALLOYS
   ========================================================== */

const gripperAlloy =
  new THREE.MeshPhysicalMaterial({
    color:
      side === 'left'
        ? '#E2C69C'
        : '#DFA17B',

    metalness: 0.96,

    roughness: 0.26,

    clearcoat: 1,

    clearcoatRoughness: 0.14,

    envMapIntensity: 2.5,

    emissive:
      side === 'left'
        ? '#BFA27C'
        : '#BC7955',

    emissiveIntensity: 0.12,
  });

const gripperPolished =
  new THREE.MeshPhysicalMaterial({
    color:
      side === 'left'
        ? '#F4DFC0'
        : '#F0B995',

    metalness: 0.94,

    roughness: 0.19,

    clearcoat: 1,

    clearcoatRoughness: 0.10,

    envMapIntensity: 2.7,

    emissive:
      side === 'left'
        ? '#C8B393'
        : '#CB9271',

    emissiveIntensity: 0.14,
  });

const gripperTitanium =
  new THREE.MeshPhysicalMaterial({
    color: '#D8D7D3',

    metalness: 0.95,

    roughness: 0.22,

    clearcoat: 1,

    clearcoatRoughness: 0.12,

    envMapIntensity: 2.5,

    emissive: '#A6A5A2',

    emissiveIntensity: 0.09,
  });

const gripperRecess =
  new THREE.MeshPhysicalMaterial({
    color: '#51473F',

    metalness: 0.88,

    roughness: 0.31,

    clearcoat: 0.75,

    envMapIntensity: 1.8,
  });

  const materials =
    createMaterials(side);

  const housing =
    housingGeometry();

  const shaft =
    shaftGeometry();

  const collar =
    collarGeometry();

  const plate =
    plateGeometry();

  const finger =
    fingerGeometry();

  const cable =
    cableGeometry();

  const bearingRing =
    new THREE.TorusGeometry(
      0.82,

      0.13,

      18,

      56,
    );

  function part(
    geometry: THREE.BufferGeometry,
    material: Metal,
  ): Part {
    const mesh = new THREE.Mesh(
      geometry,
      material,
    );

    group.add(mesh);

    return mesh;
  }

  /* ==========================================================
     MAIN ARMOURED DRIVE ASSEMBLY
     ========================================================== */

  const driveHousing =
    part(
      housing,
      materials.main,
    );

  const outerSleeve =
    part(
      housing,
      materials.main,
    );

  const middleSleeve =
    part(
      shaft,
      materials.steel,
    );

  const innerShaft =
    part(
      shaft,
      materials.titanium,
    );

  const wristCoupler =
    part(
      collar,
      materials.polished,
    );

  /* Alternating bearing collars and graphite seals. */

  const collars = [
    part(
      collar,
      materials.polished,
    ),

    part(
      collar,
      materials.graphite,
    ),

    part(
      collar,
      materials.titanium,
    ),

    part(
      collar,
      materials.graphite,
    ),

    part(
      collar,
      materials.polished,
    ),

    part(
      collar,
      materials.titanium,
    ),
  ];

  /* ==========================================================
     ARMOUR PANELS
     ========================================================== */

  const armourPanel =
    part(
      plate,
      materials.graphite,
    );

  const armourInsert =
    part(
      plate,
      materials.main,
    );

  const armourSeam =
    part(
      plate,
      materials.recess,
    );

  const housingBolts =
    Array.from(
      { length: 4 },

      () =>
        part(
          collar,
          materials.titanium,
        ),
    );

  /* ==========================================================
     TITANIUM GUIDE RAILS
     ========================================================== */

  const guideRails = [
    part(
      shaft,
      materials.titanium,
    ),

    part(
      shaft,
      materials.titanium,
    ),
  ];

  const guideMounts =
    Array.from(
      { length: 4 },

      () =>
        part(
          collar,
          materials.main,
        ),
    );

  /* ==========================================================
     INTEGRATED CABLE ROUTING
     ========================================================== */

  const cableA =
    part(
      cable,
      materials.rubber,
    );

  const cableB =
    part(
      cable,
      materials.graphite,
    );

  /* ==========================================================
     ROBOTIC WRIST

     Multi-layer circular servo bearing.
     ========================================================== */

  const wristBacking =
    part(
      collar,
      materials.graphite,
    );

  const wristHousing =
    part(
      housing,
      materials.main,
    );

  const wristRing =
    part(
      bearingRing,
      materials.titanium,
    );

  const wristRecess =
    part(
      shaft,
      materials.recess,
    );

  const wristCenter =
    part(
      collar,
      materials.polished,
    );

  const wristBolts =
    Array.from(
      { length: 4 },

      () =>
        part(
          collar,
          materials.titanium,
        ),
    );

/* ==========================================================
   FORGED ROBOTIC FINGERS

   Solid alloy bodies with raised polished faceplates.
   ========================================================== */

const fingers = Array.from(
  { length: 4 },

  () => ({
    body: part(
      finger,
      gripperAlloy,
    ),

    insert: part(
      finger,
      gripperPolished,
    ),
  }),
);

/* ==========================================================
   PRECISION METALLIC HINGES

   Graphite is restricted to the mechanical recesses.
   ========================================================== */

const joints = Array.from(
  { length: 6 },

  () => ({
    backing: part(
      collar,
      gripperAlloy,
    ),

    ring: part(
      bearingRing,
      gripperTitanium,
    ),

    cap: part(
      collar,
      gripperPolished,
    ),

    slot: part(
      plate,
      gripperRecess,
    ),
  }),
);

/* ==========================================================
   SCULPTED METALLIC CONTACT JAWS
   ========================================================== */

const pads = Array.from(
  { length: 2 },

  () => ({
    housing: part(
      finger,
      gripperTitanium,
    ),

    contact: part(
      plate,
      gripperRecess,
    ),
  }),
);

  group.visible = false;

  return {
    group,

    driveHousing,
    outerSleeve,
    middleSleeve,
    innerShaft,
    wristCoupler,

    collars,

    armourPanel,
    armourInsert,
    armourSeam,

    housingBolts,

    guideRails,
    guideMounts,

    cableA,
    cableB,

    wristBacking,
    wristHousing,
    wristRing,
    wristRecess,
    wristCenter,

    wristBolts,

    fingers,

    joints,

    pads,
  };
}

type Actuator =
  ReturnType<typeof createActuator>;

/* ============================================================
   CYLINDRICAL HARDWARE POSITIONING

   The cylinder's local vertical axis is rotated
   onto the horizontal transmission axis.
   ============================================================ */

function axial(
  mesh: Part,

  from: number,
  to: number,

  y: number,
  radius: number,

  z = 0,
) {
  const length =
    Math.abs(to - from);

  mesh.visible = length > 0.1;

  mesh.position.set(
    (from + to) / 2,

    y,

    z,
  );

  mesh.rotation.set(
    0,
    0,
    -Math.PI / 2,
  );

  mesh.scale.set(
    radius,

    Math.max(
      0.01,
      length,
    ),

    radius,
  );
}

/* ============================================================
   FACE-ORIENTED MACHINED DISC
   ============================================================ */

function disc(
  mesh: Part,

  x: number,
  y: number,
  z: number,

  radius: number,
  depth: number,
) {
  mesh.position.set(
    x,
    y,
    z,
  );

  mesh.rotation.set(
    Math.PI / 2,

    0,
    0,
  );

  mesh.scale.set(
    radius,

    depth,

    radius,
  );
}

/* ============================================================
   CONCENTRIC METAL BEARING
   ============================================================ */

function ring(
  mesh: Part,

  x: number,
  y: number,
  z: number,

  radius: number,
) {
  mesh.position.set(
    x,
    y,
    z,
  );

  mesh.rotation.set(
    0,
    0,
    0,
  );

  mesh.scale.set(
    radius,

    radius,

    radius * 0.60,
  );
}

/* ============================================================
   FORGED ARMOUR PANEL POSITIONING
   ============================================================ */

function panel(
  mesh: Part,

  x: number,
  y: number,
  z: number,

  width: number,
  height: number,
  depth: number,

  rotation = 0,
) {
  mesh.visible =
    width > 0.1 &&
    height > 0.1;

  mesh.position.set(
    x,
    y,
    z,
  );

  mesh.rotation.set(
    0,
    0,
    rotation,
  );

  mesh.scale.set(
    Math.max(0.01, width),

    Math.max(0.01, height),

    depth,
  );
}

/* ============================================================
   ARTICULATED ROBOTIC FINGER LINK
   ============================================================ */
function placeFinger(
  finger: Actuator['fingers'][number],

  from: Point,
  to: Point,

  thickness: number,

  z: number,
) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;

  const length = Math.max(
    1,
    Math.hypot(dx, dy),
  );

  const angle = Math.atan2(dy, dx);

  const x = (from.x + to.x) / 2;
  const y = (from.y + to.y) / 2;

  /* Solid forged outer structure. */

  panel(
    finger.body,

    x,
    y,
    z,

    length + thickness * 0.22,

    thickness,

    thickness * 0.95,

    angle,
  );

  /* Broad polished metallic faceplate. */

  panel(
    finger.insert,

    x,
    y,

    z + thickness * 0.54,

    length * 0.78,

    thickness * 0.67,

    thickness * 0.24,

    angle,
  );
}
/* ============================================================
   MECHANICAL HINGE BEARING
   ============================================================ */

function placeJoint(
  joint: Actuator['joints'][number],

  point: Point,

  radius: number,

  z: number,

  rotation = 0,
) {
  /* Machined outer alloy bearing. */

  disc(
    joint.backing,

    point.x,
    point.y,

    z,

    radius,

    radius * 0.64,
  );

  /* Polished titanium bearing rim. */

  ring(
    joint.ring,

    point.x,
    point.y,

    z + radius * 0.32,

    radius * 0.88,
  );

  /* Broad metallic central fastener. */

  disc(
    joint.cap,

    point.x,
    point.y,

    z + radius * 0.43,

    radius * 0.65,

    radius * 0.28,
  );

  /* Restrained recessed screw detailing. */

  panel(
    joint.slot,

    point.x,
    point.y,

    z + radius * 0.60,

    radius * 0.48,

    radius * 0.085,

    radius * 0.035,

    rotation,
  );
}

/* ============================================================
   ACTUAL TEXT SILHOUETTE

   Locate the outside edge of the original Belyga glyph.
   ============================================================ */

function outlineEdge(
  word: PhysicalWord,
  y: number,
  side: Side,
) {
  const intersections: number[] = [];

  for (const points of word.contours) {
    for (
      let i = 0;
      i < points.length;
      i++
    ) {
      const a = points[i];

      const b =
        points[
          (i + 1) % points.length
        ];

      const crosses =
        (a.y <= y && b.y > y) ||
        (b.y <= y && a.y > y);

      if (!crosses) {
        continue;
      }

      const t =
        (y - a.y) /
        (b.y - a.y);

      intersections.push(
        mix(a.x, b.x, t),
      );
    }
  }

  if (!intersections.length) {
    return side === 'left'
      ? word.bounds.min.x
      : word.bounds.max.x;
  }

  return side === 'left'
    ? Math.min(...intersections)
    : Math.max(...intersections);
}

/* ============================================================
   MASTER ROBOTIC MECHANISM UPDATE

   Original extraction timing:

   0.26 — approach begins
   0.39 — engagement begins
   0.43 — fully attached
   0.57 — title extracted
   0.58 — original portrait takes over
   ============================================================ */

export function updateActuator(
  actuator: Actuator,

  word: PhysicalWord,

  side: Side,

  progress: number,

  viewportWidth: number,

  height: number,

  sx: number,
  sy: number,
) {
  const active =
    progress > 0.26 &&
    progress < 0.58;

  actuator.group.visible = active;

  if (!active) {
    return;
  }

  const direction =
    side === 'left' ? 1 : -1;

  const origin =
    side === 'left'
      ? 0
      : viewportWidth;

  const boundsHeight =
    word.bounds.max.y -
    word.bounds.min.y;

  /* ==========================================================
     PRECISE ATTACHMENT POINTS
     ========================================================== */

  const upperLocalY =
    word.bounds.min.y +
    boundsHeight * 0.86;

  const lowerLocalY =
    word.bounds.min.y +
    boundsHeight * 0.13;

  const upperLocalX =
    outlineEdge(
      word,
      upperLocalY,
      side,
    );

  const lowerLocalX =
    outlineEdge(
      word,
      lowerLocalY,
      side,
    );

  const position =
    word.group.position;

  const upper: Point = {
    x:
      position.x +
      upperLocalX * sx,

    y:
      position.y +
      upperLocalY * sy,
  };

  const lower: Point = {
    x:
      position.x +
      lowerLocalX * sx,

    y:
      position.y +
      lowerLocalY * sy,
  };

  const approach =
    interval(
      progress,
      0.26,
      0.39,
    );

  const engagement =
    interval(
      progress,
      0.39,
      0.43,
    );

  const open =
    1 - engagement;

  const outside =
    side === 'left'
      ? Math.min(
          upper.x,
          lower.x,
        )
      : Math.max(
          upper.x,
          lower.x,
        );

  const targetWristX =
    outside -
    direction * height * 0.36;

  const wristX =
    mix(
      origin -
        direction * height * 0.70,

      targetWristX,

      approach,
    );

  const displacement =
    wristX - targetWristX;

  const centerY =
    (upper.y + lower.y) / 2;

  const distance =
    (wristX - origin) *
    direction;

  if (
    distance <
    -height * 0.15
  ) {
    actuator.group.visible = false;

    return;
  }

  function horizontal(
    local: number,
  ) {
    return origin +
      direction * local;
  }

  const available =
    Math.max(
      0.01,
      distance,
    );

  /* ==========================================================
     ACT 01 — ARMOURED DRIVE HOUSING
     ========================================================== */

  const housingStart =
    -height * 0.58;

  const housingEnd =
    Math.min(
      height * 1.0,

      available * 0.36,
    );

  const sleeveEnd =
    Math.max(
      housingEnd,

      available * 0.57,
    );

  const guideEnd =
    Math.max(
      sleeveEnd,

      available * 0.79,
    );

  const housingRadius =
    height * 0.255;

  const sleeveRadius =
    height * 0.178;

  const middleRadius =
    height * 0.095;

  const rodRadius =
    height * 0.056;

  axial(
    actuator.driveHousing,

    horizontal(housingStart),

    horizontal(housingEnd),

    centerY,

    housingRadius,
  );

  axial(
    actuator.outerSleeve,

    horizontal(housingEnd),

    horizontal(sleeveEnd),

    centerY,

    sleeveRadius,
  );

  axial(
    actuator.middleSleeve,

    horizontal(sleeveEnd),

    horizontal(guideEnd),

    centerY,

    middleRadius,
  );

  axial(
    actuator.innerShaft,

    horizontal(guideEnd),

    wristX,

    centerY,

    rodRadius,
  );

  /* ==========================================================
     MACHINED COLLAR STACKS
     ========================================================== */

  const collarPositions = [
    {
      x: housingEnd -
        height * 0.17,

      width: height * 0.09,

      radius:
        housingRadius * 1.045,
    },

    {
      x: housingEnd -
        height * 0.065,

      width: height * 0.045,

      radius:
        housingRadius * 1.06,
    },

    {
      x: housingEnd +
        height * 0.025,

      width: height * 0.09,

      radius:
        sleeveRadius * 1.23,
    },

    {
      x: sleeveEnd -
        height * 0.035,

      width: height * 0.065,

      radius:
        sleeveRadius * 1.065,
    },

    {
      x: sleeveEnd +
        height * 0.045,

      width: height * 0.07,

      radius:
        middleRadius * 1.38,
    },

    {
      x: guideEnd,

      width: height * 0.065,

      radius:
        middleRadius * 1.12,
    },
  ];

  collarPositions.forEach(
    (spec, index) => {
      axial(
        actuator.collars[index],

        horizontal(
          spec.x -
            spec.width / 2,
        ),

        horizontal(
          spec.x +
            spec.width / 2,
        ),

        centerY,

        spec.radius,
      );
    },
  );

  /* ==========================================================
     ACT 02 — INTEGRATED ARMOUR PANEL
     ========================================================== */

  const housingLength =
    housingEnd - housingStart;

  const panelWidth =
    housingLength * 0.66;

  const armourX =
    horizontal(
      (housingStart + housingEnd) /
        2,
    );

  const armourZ =
    housingRadius * 0.88;

  panel(
    actuator.armourPanel,

    armourX,
    centerY,
    armourZ,

    panelWidth,

    height * 0.23,

    height * 0.06,
  );

  panel(
    actuator.armourInsert,

    armourX,
    centerY,

    armourZ + height * 0.035,

    panelWidth * 0.88,

    height * 0.17,

    height * 0.035,
  );

  panel(
    actuator.armourSeam,

    armourX,

    centerY -
      height * 0.025,

    armourZ + height * 0.05,

    panelWidth * 0.64,

    height * 0.032,

    height * 0.018,
  );

  /* Four recessed housing fasteners. */

  const boltPlacement = [
    [-1, -1],
    [-1, 1],
    [1, -1],
    [1, 1],
  ];

  boltPlacement.forEach(
    ([x, y], index) => {
      disc(
        actuator.housingBolts[index],

        armourX +
          x * panelWidth * 0.40,

        centerY +
          y * height * 0.065,

        armourZ +
          height * 0.075,

        height * 0.024,

        height * 0.017,
      );
    },
  );

  /* ==========================================================
     ACT 03 — TITANIUM GUIDE RAILS
     ========================================================== */

  const guideStart =
    housingEnd -
    height * 0.13;

  const guideFinish =
    sleeveEnd -
    height * 0.045;

  const railOffset =
    sleeveRadius * 0.75;

  [-1, 1].forEach(
    (sign, index) => {
      const railY =
        centerY +
        sign * railOffset;

      axial(
        actuator.guideRails[index],

        horizontal(guideStart),

        horizontal(guideFinish),

        railY,

        height * 0.026,

        sleeveRadius * 0.70,
      );

      disc(
        actuator.guideMounts[index * 2],

        horizontal(guideStart),

        railY,

        sleeveRadius * 0.80,

        height * 0.043,

        height * 0.035,
      );

      disc(
        actuator.guideMounts[index * 2 + 1],

        horizontal(guideFinish),

        railY,

        sleeveRadius * 0.80,

        height * 0.043,

        height * 0.035,
      );
    },
  );

  /* ==========================================================
     ACT 04 — CURVED MECHANICAL CABLE ROUTING
     ========================================================== */

  const cableStart =
    housingStart +
    height * 0.20;

  const cableLength =
    housingEnd -
    cableStart;

  actuator.cableA.position.set(
    horizontal(cableStart),

    centerY,

    2,
  );

  actuator.cableA.scale.set(
    direction * cableLength,

    height,

    height * 0.72,
  );

  actuator.cableB.position.set(
    horizontal(
      cableStart +
        height * 0.055,
    ),

    centerY -
      height * 0.042,

    -1,
  );

  actuator.cableB.scale.set(
    direction *
      cableLength *
      0.92,

    height,

    height * 0.65,
  );

  /* ==========================================================
     ACT 05 — ROBOTIC WRIST ASSEMBLY
     ========================================================== */

  axial(
    actuator.wristCoupler,

    wristX -
      direction * height * 0.24,

    wristX,

    centerY,

    height * 0.105,

    4,
  );

  const wristRadius =
    height * 0.17;

  disc(
    actuator.wristBacking,

    wristX,
    centerY,

    3,

    wristRadius * 1.15,

    height * 0.105,
  );

  disc(
    actuator.wristHousing,

    wristX,
    centerY,

    8,

    wristRadius,

    height * 0.105,
  );

  ring(
    actuator.wristRing,

    wristX,
    centerY,

    height * 0.09 + 8,

    wristRadius * 0.91,
  );

  disc(
    actuator.wristRecess,

    wristX,
    centerY,

    height * 0.09 + 9,

    wristRadius * 0.62,

    height * 0.035,
  );

  disc(
    actuator.wristCenter,

    wristX,
    centerY,

    height * 0.12 + 10,

    wristRadius * 0.30,

    height * 0.045,
  );

  /* Four wrist bearing fasteners. */

  for (
    let i = 0;
    i < 4;
    i++
  ) {
    const angle =
      Math.PI / 4 +
      i * Math.PI / 2;

    disc(
      actuator.wristBolts[i],

      wristX +
        Math.cos(angle) *
        wristRadius * 0.73,

      centerY +
        Math.sin(angle) *
        wristRadius * 0.73,

      height * 0.12 + 10,

      height * 0.024,

      height * 0.020,
    );
  }

  /* ==========================================================
     ACT 06 — ARTICULATED UPPER FINGER
     ========================================================== */

  const upperRoot: Point = {
    x: wristX,

    y:
      centerY +
      height * 0.13,
  };

  const upperTip: Point = {
    x:
      upper.x +
      displacement -
      direction *
        open *
        height *
        0.13 -
      direction *
        height *
        0.012,

    y:
      upper.y +
      open *
      height *
      0.17,
  };

  const upperReach =
    (upperTip.x - wristX) *
    direction;

  const upperElbow: Point = {
    x:
      wristX +
      direction *
        Math.max(
          -height * 0.02,

          Math.min(
            height * 0.18,

            upperReach -
              height * 0.18,
          ),
        ),

    y:
      upperTip.y +
      height * 0.075,
  };

  /* ==========================================================
     ACT 07 — ARTICULATED LOWER FINGER
     ========================================================== */

  const lowerRoot: Point = {
    x: wristX,

    y:
      centerY -
      height * 0.13,
  };

  const lowerTip: Point = {
    x:
      lower.x +
      displacement -
      direction *
        open *
        height *
        0.13 -
      direction *
        height *
        0.012,

    y:
      lower.y -
      open *
      height *
      0.17,
  };

  const lowerReach =
    (lowerTip.x - wristX) *
    direction;

  const lowerElbow: Point = {
    x:
      wristX +
      direction *
        Math.max(
          -height * 0.02,

          Math.min(
            height * 0.18,

            lowerReach -
              height * 0.18,
          ),
        ),

    y:
      lowerTip.y -
      height * 0.075,
  };

  /* ==========================================================
     FORGED MULTI-LAYER FINGERS
     ========================================================== */

const fingerThickness =
  height * 0.175;

const fingerZ =
  5 +
  height * 0.085;

  placeFinger(
    actuator.fingers[0],

    upperRoot,
    upperElbow,

    fingerThickness,

    fingerZ,
  );

  placeFinger(
    actuator.fingers[1],

    upperElbow,
    upperTip,

    fingerThickness * 0.94,

    fingerZ,
  );

  placeFinger(
    actuator.fingers[2],

    lowerRoot,
    lowerElbow,

    fingerThickness,

    fingerZ,
  );

  placeFinger(
    actuator.fingers[3],

    lowerElbow,
    lowerTip,

    fingerThickness * 0.88,

    fingerZ,
  );

  /* ==========================================================
     SIX PRECISION HINGE BEARINGS
     ========================================================== */

  const jointPoints = [
    upperRoot,
    upperElbow,
    upperTip,

    lowerRoot,
    lowerElbow,
    lowerTip,
  ];

  jointPoints.forEach(
    (point, index) => {
      const terminal =
        index === 2 ||
        index === 5;

      placeJoint(
        actuator.joints[index],

        point,

        height *
          (
            terminal
              ? 0.055
              : 0.075
          ),

        fingerZ +
          fingerThickness *
          0.47,

        direction *
          (
            index % 2 === 0
              ? -Math.PI / 4
              : Math.PI / 4
          ),
      );
    },
  );

/* ==========================================================
   PRECISION SCULPTED CONTACT JAWS

   Polished metallic jaw housing.
   Small recessed contact surface.
   Original attachment coordinates preserved.
   ========================================================== */

[
  upperTip,
  lowerTip,
].forEach((tip, index) => {
  const pad = actuator.pads[index];

  const padX =
    tip.x +
    direction * height * 0.025;

  const jawAngle =
    direction *
    (index === 0 ? -0.20 : 0.20);

  panel(
    pad.housing,

    padX,
    tip.y,

    fingerZ + height * 0.025,

    height * 0.125,

    height * 0.115,

    height * 0.095,

    jawAngle,
  );

  panel(
    pad.contact,

    padX +
      direction * height * 0.038,

    tip.y,

    fingerZ + height * 0.065,

    height * 0.032,

    height * 0.068,

    height * 0.025,

    jawAngle,
  );
});
}