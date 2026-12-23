import fs from 'node:fs';
import path from 'node:path';

import opentype from 'opentype.js';
import * as THREE from 'three';

import {
  FontLoader,
} from 'three/examples/jsm/loaders/FontLoader.js';

/* ============================================================
   NAILY — BELYGA FONT CONVERSION

   Convert only the glyphs required by ABOUT ME.

   Local build-time conversion.
   No CDN dependencies.
   ============================================================ */

const source = path.resolve(
  'public/fonts/belyga/BelygaRegular-BLwDl.otf',
);

const destination = path.resolve(
  'public/fonts/belyga/belyga-about.typeface.json',
);

const buffer = fs.readFileSync(source);

const font = opentype.parse(
  buffer.buffer.slice(
    buffer.byteOffset,
    buffer.byteOffset + buffer.byteLength,
  ),
);

/* ============================================================
   CONVERT FONT CONTOURS INTO THREE PATHS
   ============================================================ */

function createContours(commands) {
  const contours = [];

  let current = null;

  function finishContour() {
    if (current?.curves.length) {
      current.closePath();

      contours.push(current);
    }

    current = null;
  }

  for (const command of commands) {
    switch (command.type) {
      case 'M':
        finishContour();

        current = new THREE.Path();

        current.moveTo(
          command.x,
          command.y,
        );

        break;

      case 'L':
        current?.lineTo(
          command.x,
          command.y,
        );

        break;

      case 'Q':
        current?.quadraticCurveTo(
          command.x1,
          command.y1,
          command.x,
          command.y,
        );

        break;

      case 'C':
        current?.bezierCurveTo(
          command.x1,
          command.y1,
          command.x2,
          command.y2,
          command.x,
          command.y,
        );

        break;

      case 'Z':
        finishContour();

        break;
    }
  }

  finishContour();

  return contours;
}

/* ============================================================
   SERIALIZE CONTOURS

   Preserve quadratic and cubic Bézier curves.

   Normalize OTF contour winding for Three.js.
   ============================================================ */

function serializeContours(contours) {
  if (!contours.length) {
    return '';
  }

  const largest = [...contours].sort(
    (a, b) =>
      Math.abs(
        THREE.ShapeUtils.area(
          b.getPoints(20),
        ),
      ) -
      Math.abs(
        THREE.ShapeUtils.area(
          a.getPoints(20),
        ),
      ),
  )[0];

  const reverse =
    !THREE.ShapeUtils.isClockWise(
      largest.getPoints(20),
    );

  const output = [];

  function point(value) {
    return (
      `${Number(value.x.toFixed(3))} ` +
      `${Number(value.y.toFixed(3))}`
    );
  }

  for (const contour of contours) {
    const curves = reverse
      ? [...contour.curves].reverse()
      : contour.curves;

    if (!curves.length) {
      continue;
    }

    const start = curves[0].getPoint(
      reverse ? 1 : 0,
    );

    output.push(
      `m ${point(start)}`,
    );

    for (const curve of curves) {
      const end = curve.getPoint(
        reverse ? 0 : 1,
      );

      if (
        curve instanceof THREE.LineCurve
      ) {
        output.push(
          `l ${point(end)}`,
        );
      }

      else if (
        curve instanceof
          THREE.QuadraticBezierCurve
      ) {
        output.push(
          `q ${point(end)} ` +
          `${point(curve.v1)}`,
        );
      }

      else if (
        curve instanceof
          THREE.CubicBezierCurve
      ) {
        const control1 = reverse
          ? curve.v2
          : curve.v1;

        const control2 = reverse
          ? curve.v1
          : curve.v2;

        output.push(
          `b ${point(end)} ` +
          `${point(control1)} ` +
          `${point(control2)}`,
        );
      }
    }

    output.push('z');
  }

  return output.join(' ');
}

/* ============================================================
   ONLY REQUIRED CHARACTERS
   ============================================================ */

const characters = [
  ...new Set('ABOUT ME.?'),
];

const glyphs = {};

for (const character of characters) {
  const glyph =
    font.charToGlyph(character);

  const bounds =
    glyph.getBoundingBox();

  const contours = createContours(
    glyph.path.commands,
  );

  glyphs[character] = {
    ha:
      glyph.advanceWidth ??
      font.unitsPerEm / 2,

    x_min: bounds.x1,

    x_max: bounds.x2,

    o: serializeContours(contours),
  };
}

/* ============================================================
   THREE.JS TYPEFACE JSON
   ============================================================ */

const json = {
  glyphs,

  familyName: 'Belyga',

  ascender: font.ascender,

  descender: font.descender,

  resolution: font.unitsPerEm,

  underlinePosition: 0,

  underlineThickness: 50,

  boundingBox: {
    xMin: font.tables.head.xMin,
    xMax: font.tables.head.xMax,

    yMin: font.tables.head.yMin,
    yMax: font.tables.head.yMax,
  },

  cssFontWeight: 'normal',

  cssFontStyle: 'normal',
};

/* ============================================================
   VERIFY GENERATED FONT BEFORE WRITING
   ============================================================ */

const convertedFont =
  new FontLoader().parse(json);

for (const character of 'ABOUTME.') {
  const shapes =
    convertedFont.generateShapes(
      character,
      100,
    );

  if (!shapes.length) {
    throw new Error(
      `Failed to convert glyph: ${character}`,
    );
  }

  const holes = shapes.reduce(
    (total, shape) =>
      total + shape.holes.length,
    0,
  );

  console.log(
    `Glyph ${character}: ` +
    `${shapes.length} shape(s), ` +
    `${holes} hole(s)`,
  );
}

fs.mkdirSync(
  path.dirname(destination),
  {
    recursive: true,
  },
);

fs.writeFileSync(
  destination,
  JSON.stringify(json),
);

console.log('');

console.log(
  'Belyga metallic typography font generated.',
);

console.log(destination);