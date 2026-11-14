import { rect, line, body, circle } from './plan-shapes.js';

// Interior plan symbols. Backrests, arm caps and cushions are visible from above;
// no facade drawings, upright flames or frontal organ pipes.
const piece = (name, w, h, shapes) => ({
  name,
  w,
  h,
  category: 'worship',
  // Keep cups, candle holders and pipe mouths circular in physical plan coordinates.
  shapes: shapes.map((shape) => {
    if (shape.tag !== 'circle') return shape;
    const { tag, r, ...rest } = shape;
    return {
      strokeWidth: r < 2 ? 0.45 : 0.8,
      ...rest,
      tag: 'ellipse',
      rx: r * Math.min(1, h / w),
      ry: r * Math.min(1, w / h),
    };
  }),
});
const seam = (d) => ({ ...line(d), strokeWidth: 0.65 });
const book = (x, y, w, h) => [
  body(
    `M${x} ${y + 2}Q${x + w * 0.25} ${y - 2} ${x + w / 2} ${y + 2}Q${x + w * 0.75} ${y - 2} ${x + w} ${y + 2}V${y + h}Q${x + w * 0.75} ${y + h - 3} ${x + w / 2} ${y + h}Q${x + w * 0.25} ${y + h - 3} ${x} ${y + h}Z`,
  ),
  line(`M${x + w / 2} ${y + 2}V${y + h}`),
  ...[0.3, 0.5, 0.7].map((t) =>
    seam(`M${x + 2} ${y + h * t}h${w / 2 - 4}M${x + w / 2 + 2} ${y + h * t}h${w / 2 - 4}`),
  ),
];
const candle = (x, y, r = 4) => [circle(x, y, r + 2), circle(x, y, r), circle(x, y, 0.7)];
const pew = (seats) => [
  // Lower rail is a padded kneeler in front of the seat, not a second backrest.
  rect(7, 15, 86, 12, 2),
  rect(9, 18, 82, 5, 1),
  rect(8, 27, 84, 40, 2),
  rect(11, 31, 78, 31, 3),
  ...Array.from({ length: seats - 1 }, (_, i) => line(`M${11 + ((i + 1) * 78) / seats} 32v29`)),
  rect(3, 10, 6, 62, 2),
  rect(91, 10, 6, 62, 2),
  line('M5 17v47M94 17v47'),
  rect(17, 67, 4, 17),
  rect(79, 67, 4, 17),
  rect(12, 80, 76, 13, 3),
  rect(15, 83, 70, 7, 2),
];

export const chapelAssets = {
  chapelPew: piece('Banco de igreja · quatro lugares e ajoelhador', 2.8, 1.05, pew(4)),
  chapelShortPew: piece('Banco de capela · dois lugares e ajoelhador', 1.5, 1.05, pew(2)),
  chapelCurvedPew: piece('Banco de igreja · arco de assembleia', 3.2, 1.5, [
    body('M5 20Q50 1 95 20L88 69Q50 49 12 69Z'),
    line('M7 28Q50 10 93 28M13 60Q50 43 87 60'),
    body('M11 32Q50 17 89 32L85 56Q50 42 15 56Z'),
    line('M30 26L33 49M50 23V46M70 26L67 49'),
    body('M4 17L11 19L17 65L11 69ZM89 19L96 17L89 69L83 65Z'),
    line('M23 65v13M77 65v13'),
    body('M18 79Q50 63 82 79L80 90Q50 76 20 90Z'),
    seam('M22 83Q50 70 78 83'),
  ]),
  chapelPrayerKneeler: piece('Genuflexório individual · livro e apoio', 0.7, 0.9, [
    rect(12, 13, 76, 25, 3),
    rect(16, 17, 68, 17, 2),
    ...book(28, 16, 44, 19),
    rect(18, 38, 8, 38),
    rect(74, 38, 8, 38),
    rect(12, 71, 76, 22, 5),
    rect(18, 76, 64, 12, 4),
    seam('M22 82h56'),
  ]),
  chapelPlainAltar: piece('Altar · mesa de pedra', 2.4, 1.1, [
    rect(10, 10, 80, 80, 2),
    rect(5, 15, 90, 70, 2),
    rect(9, 20, 82, 60, 1),
    line('M13 24h74M13 76h74'),
    seam('M15 28l5 4M79 64l5 6'),
    // Inlaid cross on the tabletop, not a vertical sculpture.
    body('M47 33H53V43H63V49H53V66H47V49H37V43H47Z'),
  ]),
  chapelCeremonialAltar: piece('Altar · toalha, livro e cálice', 2.6, 1.2, [
    rect(5, 12, 90, 76, 2),
    rect(9, 16, 82, 68, 1),
    body('M17 12H83V88H17Z'),
    line('M20 16v68M80 16v68'),
    ...[23, 32, 41, 50, 59, 68, 77].map((x) => seam(`M${x} 84v4`)),
    ...book(28, 35, 30, 32),
    circle(68, 51, 8),
    circle(68, 51, 5.5),
    circle(68, 51, 2),
    ...candle(11, 26, 2),
    ...candle(89, 26, 2),
  ]),
  chapelLectern: piece('Ambão · estante de leitura', 0.85, 0.7, [
    body('M28 8H72L86 24V85H14V24Z'),
    rect(25, 68, 50, 23, 3),
    line('M30 73h40M30 84h40'),
    rect(9, 12, 82, 52, 4),
    rect(14, 17, 72, 41, 2),
    ...book(22, 20, 56, 32),
    rect(14, 57, 72, 6, 1),
    line('M79 18q14-10 13-15'),
    circle(92, 4, 2),
  ]),
  chapelPulpit: piece('Púlpito octogonal · acesso aberto', 1.65, 1.6, [
    body('M27 7H73L93 27V72L73 92H27L7 72V27Z'),
    // Railing on three sides; rear opening stays unblocked.
    line('M30 85H26L14 69V30L30 14H70L86 30V69L74 85H70'),
    line('M30 80H28L19 67V32L32 19H68L81 32V67L72 80H70'),
    ...[
      [16, 30],
      [30, 15],
      [70, 15],
      [84, 30],
      [16, 68],
      [84, 68],
    ].map(([x, y]) => rect(x - 2, y - 2, 4, 4, 1)),
    rect(28, 20, 44, 26, 2),
    ...book(33, 23, 34, 18),
    rect(32, 86, 36, 13),
    line('M33 90h34M33 95h34'),
  ]),
  chapelBaptismalFont: piece('Pia batismal · cuba octogonal', 1.15, 1.15, [
    body('M30 4H70L96 30V70L70 96H30L4 70V30Z'),
    line('M32 10H68L90 32V68L68 90H32L10 68V32Z'),
    circle(50, 50, 33),
    circle(50, 50, 27),
    circle(50, 50, 23),
    seam('M34 46q8-5 16 0t16 0M33 54q9-5 18 0t15 0'),
    ...[0, 90, 180, 270].map((a) => ({ ...line('M47 8h6'), transform: `rotate(${a} 50 50)` })),
  ]),
  chapelConfessional: piece('Confessionário · três cabines abertas', 2.7, 1.8, [
    // Walls in plan view. Front thresholds and swing arcs make entrances readable.
    body('M3 4H97V94H92V9H8V94H3Z'),
    rect(32, 9, 4, 48),
    rect(64, 9, 4, 48),
    rect(32, 73, 4, 21),
    rect(64, 73, 4, 21),
    line('M33 57v16M35 57v16M65 57v16M67 57v16'),
    ...[60, 64, 68, 72].map((y) => seam(`M32 ${y}h4M64 ${y}h4`)),
    rect(41, 25, 18, 24, 3),
    rect(40, 20, 20, 7, 2),
    line('M43 31h14'),
    rect(13, 22, 12, 20, 2),
    rect(75, 22, 12, 20, 2),
    rect(14, 60, 13, 15, 3),
    rect(73, 60, 13, 15, 3),
    line('M8 94h5M28 94h13M59 94h13M87 94h5'),
    line('M13 94V79M41 94V76M87 94V79'),
    seam('M13 79A15 15 0 0 1 28 94M41 76A18 18 0 0 1 59 94M87 79A15 15 0 0 0 72 94'),
  ]),
  chapelOrganConsole: piece('Órgão · console, pedaleira e banco', 1.8, 1.65, [
    rect(6, 4, 88, 52, 4),
    rect(11, 9, 78, 41, 2),
    ...[23, 37].flatMap((y) => [
      rect(23, y, 54, 11),
      ...Array.from({ length: 12 }, (_, i) => line(`M${27 + i * 4} ${y}v11`)),
      ...[27, 31, 39, 43, 47, 55, 59, 67, 71].map((x) => ({
        ...rect(x, y, 2.4, 6),
        fill: 'currentColor',
      })),
    ]),
    ...[15, 85].flatMap((x) => [17, 27, 37, 47].map((y) => circle(x, y, 2))),
    ...book(36, 9, 28, 12),
    body('M23 56H77L84 91H16Z'),
    ...Array.from({ length: 13 }, (_, i) => line(`M${25 + i * 4} 58L${20 + i * 5} 88`)),
    rect(19, 67, 62, 12, 4),
    rect(24, 70, 52, 6, 3),
  ]),
  chapelOrganPipes: piece('Órgão · bateria de tubos vista superior', 2.4, 0.75, [
    rect(4, 8, 92, 84, 2),
    rect(8, 13, 84, 74, 1),
    ...[19, 35, 51, 67, 83].flatMap((x, i) => [
      circle(x, 35, 9 + (2 - Math.abs(i - 2)) * 1.5),
      circle(x, 35, 6 + (2 - Math.abs(i - 2)) * 1.5),
      circle(x, 67, 7),
      circle(x, 67, 4.5),
    ]),
    line('M11 18h78M11 82h78'),
  ]),
  chapelVotiveRack: piece('Velário · bandeja de velas votivas', 1, 0.6, [
    rect(5, 5, 90, 90, 3),
    rect(10, 11, 80, 78, 2),
    ...[23, 41, 59, 77].flatMap((x) => [28, 50, 72].flatMap((y) => candle(x, y, 5))),
    rect(1, 32, 4, 36, 1),
    rect(95, 32, 4, 36, 1),
  ]),
  chapelFloorCandelabrum: piece('Candelabro de piso · cinco braços', 0.75, 0.75, [
    circle(50, 50, 17),
    circle(50, 50, 13),
    ...[0, 72, 144, 216, 288].flatMap((a) => [
      { ...body('M47 48L45 18H55L53 48Z'), transform: `rotate(${a} 50 50)` },
      ...candle(50, 15, 7).map((s) => ({ ...s, transform: `rotate(${a} 50 50)` })),
    ]),
    circle(50, 50, 6),
  ]),
  chapelSacristyTable: piece('Sacristia · mesa de preparação litúrgica', 1.6, 0.8, [
    rect(4, 8, 92, 84, 3),
    rect(8, 13, 84, 74, 1),
    rect(12, 20, 35, 45, 2),
    rect(16, 24, 31, 41, 2),
    line('M19 27h25M19 61h25'),
    seam('M28 29v26M21 42h14'),
    ...book(57, 20, 28, 27),
    circle(63, 68, 9),
    circle(63, 68, 6),
    circle(81, 68, 6),
    circle(81, 68, 3.5),
  ]),
  chapelOfferingBox: piece('Caixa de ofertas · tampo com fenda', 0.5, 0.45, [
    rect(12, 9, 76, 82, 4),
    rect(17, 14, 66, 72, 2),
    rect(22, 24, 56, 6, 2),
    line('M25 27h50'),
    rect(37, 47, 26, 25, 2),
    circle(50, 56, 3),
    line('M50 58v8'),
    ...[23, 77].flatMap((x) => [circle(x, 19, 1.5), circle(x, 80, 1.5)]),
  ]),
};

