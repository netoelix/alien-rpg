import { colonyInfrastructure } from './colony-infrastructure.js';
import { colonyAgriculture } from './colony-agriculture.js';
import { colonyLivestock } from './colony-livestock.js';
// External silhouettes in normalized coordinates; footprints are metres.
const rect = (x, y, width, height, rx = 0) => ({ tag: 'rect', x, y, width, height, rx });
const line = (d) => ({ tag: 'path', d, fill: 'none' });
const circle = (cx, cy, r) => ({ tag: 'circle', cx, cy, r });
const ribs = (x, y, w, h, count) =>
  Array.from({ length: count }, (_, i) =>
    line('M' + (x + (i * w) / (count - 1)) + ' ' + y + 'v' + h),
  );
// Common roof vocabulary: thick parapets, raised curbs, glazing and fan blades.
const stroke = (shape, width) => ({ ...shape, strokeWidth: width });
const roof = (x, y, w, h) => [
  stroke(rect(x, y, w, h, 2), 1.5),
  rect(x + 2, y + 2, w - 4, h - 4, 1),
  line('M' + (x + 3) + ' ' + (y + h - 5) + 'h' + (w - 6)),
];
const skylight = (x, y, w, h) => [
  stroke(rect(x, y, w, h, 1), 1.1),
  rect(x + 2, y + 2, w - 4, h - 5),
  ...Array.from({ length: 3 }, (_, i) =>
    line('M' + (x + 2 + ((i + 1) * (w - 4)) / 4) + ' ' + (y + 2) + 'v' + (h - 5)),
  ),
  line('M' + (x + 3) + ' ' + (y + 6) + 'l3-3M' + (x + w - 7) + ' ' + (y + h - 5) + 'l3-3'),
];
const pipe = (d) => [stroke(line(d), 3), stroke(line(d), 1.3)];
const tank = (x, y, r) => [
  stroke(circle(x, y, r), 1.4),
  circle(x, y, r - 2),
  line('M' + (x - r + 3) + ' ' + y + 'Q' + x + ' ' + (y - r + 2) + ' ' + (x + r - 3) + ' ' + y),
  circle(x + 3, y - 2, 2.5),
  stroke(line('M' + (x - r - 2) + ' ' + (y - 7) + 'v14'), 1.3),
  ...[-5, -2, 1, 4].map((v) => line('M' + (x - r - 3) + ' ' + (y + v) + 'h3')),
];
const asset = (name, w, h, shapes) => ({
  name,
  w,
  h,
  category: 'settlement',
  exterior: true,
  shapes,
});

const grille = (x, y, w, h) => [rect(x, y, w, h, 1), ...ribs(x + 2, y + 2, w - 4, h - 4, 6)];
const buildings = {
  colonyHydroponics: asset('Fazenda hidropônica', 54, 38, [
    ...roof(5, 6, 90, 88),
    ...[12, 39, 66].flatMap((x) => [
      ...skylight(x, 13, 22, 59),
      ...[28, 43, 58].map((y) => line('M' + (x + 2) + ' ' + y + 'h18')),
    ]),
    ...pipe('M16 80H84'),
    ...tank(22, 82, 8),
    ...tank(78, 82, 8),
    ...roof(40, 75, 20, 16),
    ...grille(44, 79, 12, 8),
  ]),
  colonyGreenhouse: asset('Estufas de cultivo · conjunto', 30, 24, [
    ...[5, 37, 69].flatMap((x) => [
      stroke(rect(x, 7, 25, 73, 6), 1.4),
      rect(x + 2, 9, 21, 69, 5),
      line('M' + (x + 12.5) + ' 10v66'),
      ...[22, 36, 50, 64].map((y) => stroke(line('M' + (x + 2) + ' ' + y + 'h21'), 1)),
      ...[14, 28, 42, 56, 70].flatMap((y) => [
        line('M' + (x + 4) + ' ' + (y + 4) + 'l4-4'),
        line('M' + (x + 16) + ' ' + (y + 4) + 'l4-4'),
      ]),
      rect(x + 8, 80, 9, 6),
    ]),
    ...roof(10, 86, 80, 10),
    ...roof(38, 87, 24, 12),
  ]),
  colonyLandingPad: asset('Plataforma de pouso · espaço-porto', 48, 48, [
    stroke({ tag: 'path', d: 'M25 5H75L95 25V75L75 95H25L5 75V25Z' }, 1.5),
    line('M26 8H74L92 26V74L74 92H26L8 74V26Z'),
    line('M28 12H72L88 28V72L72 88H28L12 72V28Z'),
    // Recessed deck edge and segmented approach markings.
    stroke(line('M13 73L28 87H72L87 73'), 1.1),
    stroke({ ...circle(50, 50, 30), fill: 'none' }, 1.2),
    { ...circle(50, 50, 27.5), fill: 'none' },
    stroke(line('M43 38v24M57 38v24M43 50h14'), 1.8),
    ...[
      [50, 18],
      [82, 50],
      [50, 82],
      [18, 50],
    ].flatMap(([x, y]) => [
      stroke(rect(x - 3, y - 2, 6, 4, 1), 1),
      rect(x - 1.8, y - 1, 3.6, 2, 0.5),
    ]),
    ...[0, 90, 180, 270].flatMap((angle) => [
      {
        ...stroke(line('M20 20l5 5M23 17l5 5M17 23l5 5'), 1.2),
        transform: 'rotate(' + angle + ' 50 50)',
      },
      { ...rect(36, 7.5, 8, 3, 0.5), transform: 'rotate(' + angle + ' 50 50)' },
      { ...line('M38 8.5h4'), transform: 'rotate(' + angle + ' 50 50)' },
    ]),
  ]),
};

export const settlementAssets = {
  ...colonyLivestock,
  ...colonyAgriculture,
  ...colonyInfrastructure,
  ...Object.fromEntries(
    Object.entries(buildings).map(([id, asset]) => [
      id,
      { ...asset, category: id === 'colonyLandingPad' ? 'settlement' : 'agriculture' },
    ]),
  ),
};


