import { rect, line, body, circle } from './plan-shapes.js';
import { building, heavy, fine, plate } from './colony-architecture.js';

// Colonial church: solid roof, three distinct towers, no baked-in roof equipment.
const sideTower = (x) => [
  heavy(`M${x + 4} 62H${x + 16}L${x + 20} 66V80L${x + 16} 84H${x + 4}L${x} 80V66Z`),
  line(`M${x + 5} 65H${x + 15}L${x + 17} 68V78L${x + 15} 81H${x + 5}L${x + 3} 78V68Z`),
  heavy(`M${x + 6} 68H${x + 14}L${x + 16} 70V77L${x + 13} 79H${x + 6}L${x + 4} 77V70Z`),
  line(`M${x + 5} 70L${x + 10} 73L${x + 15} 70M${x + 5} 77L${x + 10} 73L${x + 14} 78`),
  rect(x + 9, 72, 2, 2),
];
export const churchExteriorAssets = {
  colonyThreeTowerChurch: building(
    'Igreja colonial · duas torres e campanário central',
    36,
    44,
    'settlement-living',
    [
      // Buttresses sit outside the nave and are drawn before its roof.
      ...[21, 31, 55, 65].flatMap((y) => [
        rect(23, y, 7, 4),
        rect(70, y, 7, 4),
        fine(`M24 ${y + 2}h5M71 ${y + 2}h5`),
      ]),
      heavy('M40 4H60L73 15V35H89V52H73V78H27V52H11V35H27V15Z'),
      line('M41 8H59L69 17V39H85V48H69V74H31V48H15V39H31V17Z'),
      // Metal standing seams and hip roof junctions follow the footprint.
      line('M50 8V73M31 17L50 25L69 17M31 39L50 44L69 39M15 43H85M31 48L50 44L69 48'),
      ...[22, 30, 56, 65].map((y) => fine(`M32 ${y}L49 ${y + 5}M51 ${y + 5}L68 ${y}`)),
      ...plate(14, 70, 72, 12),
      ...sideTower(3),
      ...sideTower(77),
      // Central belfry seen from above: open platform, four posts, space for a separate bell.
      heavy('M41 68H59L64 73V90L59 95H41L36 90V73Z'),
      line('M42 72H58L60 75V88L57 91H43L40 88V75Z'),
      ...[40, 57].flatMap((x) => [rect(x, 73, 3, 3), rect(x, 87, 3, 3)]),
      fine('M43 77H57M43 87H57'),
      heavy('M40 95H60V99H40Z'),
      fine('M43 97h14'),
    ],
  ),
  // Non-colony prefix and exterior category intentionally allow placement in both modes.
  churchBell: building('Sino de igreja · boca circular e cavalete', 2.4, 2.4, 'exterior', [
    ...plate(7, 12, 14, 76),
    ...plate(79, 12, 14, 76),
    ...[22, 74].flatMap((y) => [rect(21, y, 58, 4), fine(`M24 ${y + 2}h52`)]),
    { ...circle(50, 50, 32), strokeWidth: 1.3 },
    circle(50, 50, 28),
    circle(50, 50, 21),
    circle(50, 50, 12),
    // Bell shoulder and crown; the mouth is below, so no frontal bell silhouette or clapper.
    ...[0, 90, 180, 270].map((angle) => ({
      ...line('M50 20v7'),
      transform: `rotate(${angle} 50 50)`,
    })),
    rect(14, 46, 72, 8, 2),
    line('M18 50h64'),
    ...plate(43, 40, 14, 20),
    circle(50, 50, 3),
    ...[14, 86].map((x) => circle(x, 50, 3)),
    ...[18, 82].flatMap((y) => [circle(14, y, 1), circle(86, y, 1)]),
  ]),
};

const thin = (d) => ({ ...line(d), strokeWidth: 0.6 });
const instrument = (name, w, h, shapes) => ({
  name,
  w,
  h,
  category: 'music',
  shapes: shapes.map((s) => {
    if (s.tag !== 'circle') return s;
    const { r, tag, ...rest } = s;
    return {
      strokeWidth: 0.7,
      ...rest,
      tag: 'ellipse',
      rx: r * Math.min(1, h / w),
      ry: r * Math.min(1, w / h),
    };
  }),
});
const keyboard = (x, y, w, h, keys = 21) => [
  rect(x, y, w, h),
  ...Array.from({ length: keys - 1 }, (_, i) => thin(`M${x + ((i + 1) * w) / keys} ${y}v${h}`)),
  ...Array.from({ length: keys - 1 }, (_, i) =>
    i % 7 === 2 || i % 7 === 6
      ? null
      : {
          ...rect(x + ((i + 1) * w) / keys - (w / keys) * 0.28, y, (w / keys) * 0.56, h * 0.6),
          fill: 'currentColor',
          stroke: 'none',
        },
  ).filter(Boolean),
];
const strings = (x, y, width, height, count) =>
  Array.from({ length: count }, (_, i) => thin(`M${x + (i * width) / (count - 1)} ${y}v${height}`));
const neck = (x, y, w, h, frets = 9) => [
  rect(x, y, w, h),
  ...Array.from({ length: frets }, (_, i) => thin(`M${x} ${y + 3 + (i * (h - 6)) / frets}h${w}`)),
];
export const musicAssets = {
  musicGrandPiano: instrument('Piano de cauda · tampo aberto', 1.55, 2.35, [
    // Soundboard outline and strings in plan, not the side elevation of the lid.
    body('M9 76V17Q9 5 24 5H47Q63 6 67 23L72 42Q74 49 87 52Q95 55 93 69L91 80H9Z'),
    line('M14 69V19Q14 11 26 11H46Q57 12 61 26L67 44Q71 55 85 57L87 69Z'),
    ...[19, 25, 31, 37, 43, 49, 55, 61, 67, 73, 79].map((x, i) =>
      thin(`M${x} ${i < 6 ? 17 : 34 + (i - 6) * 5}V68`),
    ),
    body('M15 57Q42 36 69 49L75 56Q48 44 17 64Z'),
    line('M15 70H88'),
    ...keyboard(14, 73, 74, 13, 28),
    rect(29, 91, 44, 8, 3),
    thin('M33 95h36'),
  ]),
  musicAnalogSynth: instrument('Sintetizador analógico · teclas e patch bay', 1.25, 0.5, [
    body('M4 7H96V92H4Z'),
    rect(7, 11, 86, 77, 2),
    ...keyboard(10, 51, 80, 31, 21),
    ...[17, 28, 39].flatMap((x) => [circle(x, 23, 3), circle(x, 38, 3)]),
    rect(47, 17, 23, 23, 2),
    thin('M50 32l4-8 4 11 4-13 5 8'),
    ...[77, 86].flatMap((x) => [18, 29, 40].map((y) => circle(x, y, 1.7))),
    thin('M77 18Q65 7 86 29M77 40Q91 54 86 18'),
    rect(1, 15, 4, 69, 1),
    rect(95, 15, 4, 69, 1),
  ]),
  musicAcousticGuitar: instrument('Violão · cordas, roseta e cavalete', 0.42, 1.05, [
    body(
      'M42 45Q22 39 20 55Q20 63 28 66Q10 73 13 85Q16 98 50 97Q84 98 87 85Q90 73 72 66Q80 63 80 55Q78 39 58 45Z',
    ),
    line(
      'M38 48Q25 45 25 55Q25 62 33 66Q17 75 18 84Q20 93 50 93Q80 93 82 84Q83 75 67 66Q75 62 75 55Q75 45 62 48',
    ),
    circle(50, 66, 10),
    circle(50, 66, 8),
    ...neck(42, 18, 16, 43, 10),
    body('M40 3H60L62 18H38Z'),
    ...[7, 11, 15].flatMap((y) => [rect(34, y, 5, 2, 1), rect(61, y, 5, 2, 1)]),
    rect(35, 82, 30, 4, 1),
    ...strings(45, 5, 10, 79, 6),
    ...[40, 44, 48, 52, 56, 60].map((x) => circle(x, 84, 0.6)),
  ]),
  musicElectricGuitar: instrument('Guitarra elétrica · corpo de recortes', 0.38, 1.02, [
    body(
      'M36 44L29 39Q19 45 24 56L30 64Q10 70 15 86Q21 98 51 96Q83 97 86 82Q90 70 71 65L77 49Q77 38 68 38L62 50H38Z',
    ),
    body('M39 52H63L67 66L78 74L70 87H35L28 76L38 66Z'),
    ...neck(43, 17, 14, 47, 12),
    body('M42 3H60L65 8L57 19H42Z'),
    ...[5, 8, 11, 14, 17].map((y) => rect(36, y, 6, 1.5, 1)),
    rect(39, 65, 23, 4, 1),
    rect(39, 74, 23, 4, 1),
    rect(38, 83, 24, 4, 1),
    ...strings(45, 6, 10, 79, 6),
    circle(75, 82, 3),
    circle(69, 90, 2),
    thin('M62 80l11-8'),
  ]),
  musicViolin: instrument('Violino e arco · apoio de queixo', 0.36, 0.65, [
    body(
      'M38 36Q22 34 22 44Q20 51 32 55Q30 62 18 65Q15 81 30 89Q49 97 68 89Q82 80 79 65Q68 63 65 55Q77 50 75 43Q74 34 59 36Z',
    ),
    ...neck(42, 16, 13, 43, 0),
    body('M42 5Q48 1 54 5V17H42Z'),
    circle(48, 9, 3),
    ...[14, 20].flatMap((y) => [rect(35, y, 7, 2), rect(55, y, 7, 2)]),
    line('M31 59q-8 1-5 6t-4 7M65 59q8 1 5 6t4 7'),
    rect(37, 68, 24, 3),
    body('M43 75H54L57 86H40Z'),
    ...strings(45, 9, 7, 73, 4),
    body('M23 82Q39 76 43 87L39 93H25Z'),
    line('M90 7Q96 46 90 90M88 10V88'),
    rect(85, 83, 8, 10, 1),
  ]),
  musicTableZither: instrument('Cítara de mesa · caixa e cordas', 0.95, 0.65, [
    // A tabletop zither: soundbox and strings lie in the horizontal plane.
    body('M15 9Q49 0 79 22L91 84L82 94H10L5 84Z'),
    body('M23 18Q49 10 70 28L80 79H18Z'),
    ...Array.from({ length: 12 }, (_, i) =>
      thin(`M${24 + i * 4} ${21 + i * 0.85}L${20 + i * 5} 77`),
    ),
    body('M11 80H85V90H11Z'),
    line('M15 84h66M13 79L21 14M75 26L86 80'),
    ...[23, 35, 47, 59, 71].map((x) => circle(x, 85, 1)),
  ]),
  musicDrumKit: instrument('Bateria acústica · tambores, pratos e banco', 2.1, 1.8, [
    // Bass drum lies on its side, represented by hoops and its horizontal shell.
    rect(37, 27, 28, 39, 3),
    rect(37, 28, 28, 5),
    rect(37, 59, 28, 5),
    line('M40 34v23M62 34v23'),
    ...[
      [32, 25, 12],
      [65, 24, 11],
      [76, 58, 16],
      [28, 58, 12],
    ].flatMap(([x, y, r]) => [
      circle(x, y, r),
      circle(x, y, r - 2),
      ...[0, 90, 180, 270].map((a) => ({
        ...thin(`M${x} ${y - r}v2`),
        transform: `rotate(${a} ${x} ${y})`,
      })),
    ]),
    ...[
      [15, 16, 13],
      [85, 13, 12],
      [10, 50, 9],
    ].flatMap(([x, y, r]) => [
      line(`M${x} ${y}l-5 12m5-12 6 11`),
      circle(x, y, r),
      circle(x, y, r - 2),
      circle(x, y, 2),
    ]),
    rect(46, 66, 7, 12, 2),
    line('M49.5 68v8'),
    circle(49, 89, 10),
    circle(49, 89, 7),
    thin('M19 56l13 5M22 63l10-11'),
  ]),
};

