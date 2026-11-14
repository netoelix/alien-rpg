import { line, rect, circle } from './plan-shapes.js';
import { building, fine, heavy, pipe, plate } from './colony-architecture.js';
// Orthographic roofs: the curved lines are roof seams, never perspective walls.
const shell = (x, y, w, h, bevel = 4) => [
  heavy(
    `M${x + bevel} ${y}H${x + w - bevel}L${x + w} ${y + bevel}V${y + h - bevel}L${x + w - bevel} ${y + h}H${x + bevel}L${x} ${y + h - bevel}V${y + bevel}Z`,
  ),
  line(
    `M${x + bevel + 1} ${y + 2}H${x + w - bevel - 1}L${x + w - 2} ${y + bevel + 1}V${y + h - bevel - 1}L${x + w - bevel - 1} ${y + h - 2}H${x + bevel + 1}L${x + 2} ${y + h - bevel - 1}V${y + bevel + 1}Z`,
  ),
];
const vault = (x, y, w, h, bays = 5) => [
  ...shell(x, y, w, h),
  line(`M${x + w * 0.25} ${y + 3}V${y + h - 3}M${x + w * 0.75} ${y + 3}V${y + h - 3}`),
  ...Array.from({ length: bays }, (_, i) => {
    const v = y + 7 + (i * (h - 14)) / (bays - 1);
    return line(`M${x + 2} ${v + 2}Q${x + w / 2} ${v - 2} ${x + w - 2} ${v + 2}`);
  }),
  ...plate(x + w / 2 - 3, y + 4, 6, 7),
];
const canopy = (x, y, w, h = 8) => [
  ...plate(x, y, w, h),
  fine(`M${x + 3} ${y + 2}v${h - 4}M${x + w - 3} ${y + 2}v${h - 4}`),
];
const steps = (x, y, w) => [rect(x, y, w, 6), line(`M${x} ${y + 2}h${w}M${x} ${y + 4}h${w}`)];
const civic = (name, w, h, shapes) => building(name, w, h, 'settlement-living', shapes);
export const colonyNeighborhood = {
  colonyArchedTrailer: civic('Moradia operária · módulo arqueado', 12, 8, [
    ...[18, 72].flatMap((x) => [rect(x, 10, 9, 80, 1), fine(`M${x + 2} 12v76`)]),
    ...vault(10, 17, 80, 61, 6),
    ...plate(39, 28, 22, 15),
    ...shell(2, 35, 10, 23, 2),
    ...canopy(33, 78, 34),
    ...steps(37, 86, 26),
    ...pipe('M87 28H96V62H90'),
  ]),
  colonyExtendedTrailer: civic('Moradia operária · módulo com anexo', 18, 10, [
    ...vault(5, 10, 55, 77, 7),
    ...shell(60, 38, 35, 49),
    ...plate(66, 60, 23, 18),

    ...canopy(51, 86, 30),
    ...steps(55, 94, 22),
    ...pipe('M60 29H82V38'),
  ]),
  colonyTwinQuarters: civic('Alojamento geminado · duas alas', 24, 16, [
    ...shell(37, 36, 26, 25),
    ...vault(4, 12, 35, 72, 6),
    ...vault(61, 12, 35, 72, 6),
    ...plate(43, 40, 14, 15),
    ...canopy(39, 61, 22, 12),
    ...steps(42, 73, 16),

    ...pipe('M39 26H61M39 29H61'),
  ]),
  colonyWorkerRow: civic('Vila operária · quatro moradias', 40, 14, [
    ...[3, 27, 51, 75].flatMap((x) => [
      ...vault(x, 12, 22, 65, 6),
      ...canopy(x + 4, 77, 14),
      ...steps(x + 6, 85, 10),
    ]),
    ...pipe('M7 7H93M14 7v5M38 7v5M62 7v5M86 7v5'),
  ]),
  colonyCourtyardHousing: civic('Residências · pátio comunitário', 38, 32, [
    ...shell(7, 7, 86, 22),
    ...shell(7, 29, 23, 55),
    ...shell(70, 29, 23, 55),
    ...[14, 32, 50, 68].flatMap((x) => [line(`M${x + 13} 10v16`)]),
    ...[35, 55].flatMap((y) => [line(`M10 ${y + 17}h17M73 ${y + 17}h17`)]),
    ...canopy(30, 29, 40, 8),
    ...canopy(30, 37, 7, 40),
    ...canopy(63, 37, 7, 40),
    ...plate(43, 43, 14, 12),
    line('M38 83h24M38 86h24'),
    ...steps(39, 88, 22),
  ]),
  colonyResidentialSlab: civic('Bloco residencial · galerias externas', 42, 22, [
    ...shell(5, 8, 90, 78),
    ...shell(10, 13, 80, 62),
    ...[19, 35, 51, 67].flatMap((x) => [line(`M${x} 17v54`)]),
    ...[18, 37, 56, 75].flatMap((x) => [rect(x, 78, 10, 6), fine(`M${x + 5} 79v4`)]),
    ...shell(2, 31, 13, 32, 2),
    ...shell(85, 31, 13, 32, 2),
    ...plate(44, 53, 32, 14),
    ...canopy(39, 86, 22),
    ...steps(42, 94, 16),
  ]),
  colonyCornerBar: civic('Bar de esquina · salão industrial', 22, 18, [
    ...shell(6, 9, 88, 69, 8),
    ...shell(13, 16, 64, 46),
    ...plate(21, 43, 40, 12),

    ...canopy(7, 78, 70, 12),
    ...canopy(77, 64, 17, 26),
    ...steps(29, 90, 25),
    // Neon fixture sits on the roof edge; its supports remain visible from above.
    rect(14, 71, 49, 4, 1),
    fine('M17 73h43M20 68v3M56 68v3'),
  ]),
  colonyWorkerCanteen: civic('Cantina colonial · cozinha anexa', 28, 20, [
    ...vault(5, 12, 61, 66, 6),
    ...shell(66, 24, 30, 54),

    ...pipe('M84 55H91V72'),
    ...canopy(11, 78, 48, 12),
    ...steps(25, 90, 22),
    ...canopy(72, 78, 18),
  ]),
  colonyCourtyardBrothel: civic('Bordel colonial · suítes e pátio reservado', 30, 28, [
    ...shell(8, 8, 84, 23),
    ...shell(8, 31, 25, 43),
    ...shell(67, 31, 25, 43),
    ...shell(18, 74, 64, 17),
    ...[37, 54].flatMap((y) => [line(`M11 ${y + 13}h19M70 ${y + 13}h19`)]),
    ...canopy(33, 31, 34, 7),
    // Courtyard stays open: no opaque base beneath the separate wings.
    { ...circle(50, 55, 9), fill: 'none' },
    circle(50, 55, 5),
    ...canopy(37, 87, 26, 8),
    ...steps(41, 94, 18),
    rect(35, 79, 30, 3, 1),
    fine('M38 80.5h24'),
  ]),
  colonyNightclub: civic('Clube noturno · auditório e foyer', 34, 28, [
    heavy('M19 9H69L88 28V57L69 76H19L5 62V23Z'),
    line('M21 13H67L83 30V55L67 71H21L10 60V25Z'),
    ...[25, 37, 49, 61].map((x) => line(`M${x} 15v54`)),
    ...shell(30, 31, 35, 22),
    ...plate(34, 35, 27, 14),
    ...shell(22, 76, 51, 17),
    ...canopy(33, 90, 28, 7),
    ...shell(85, 31, 12, 33, 2),
    rect(27, 80, 41, 4, 1),
    fine('M30 82h35'),
  ]),
  colonyDistrictOffice: civic('Administração distrital · alas em T', 34, 28, [
    ...shell(5, 9, 90, 29),
    ...shell(32, 38, 36, 48),

    ...shell(39, 45, 22, 30, 3),
    ...plate(43, 50, 14, 18),
    ...canopy(23, 79, 54, 11),
    ...steps(35, 90, 30),
    ...[15, 78].flatMap((x) => [rect(x, 42, 7, 16), line(`M${x + 3.5} 43v14`)]),
    fine('M36 40h28M36 74h28'),
  ]),
  colonySheriffOffice: building(
    'Delegacia colonial · garagem e custódia',
    30,
    24,
    'settlement-care',
    [
      ...shell(6, 8, 60, 77, 6),
      ...shell(66, 30, 29, 55),
      ...shell(13, 15, 45, 33),
      ...plate(20, 22, 30, 18),
      ...canopy(13, 85, 39, 10),
      ...steps(24, 94, 17),
      rect(70, 76, 20, 15),
      ...Array.from({ length: 5 }, (_, i) => fine(`M72 ${79 + i * 2}h16`)),
      ...shell(78, 8, 16, 18, 2),
      circle(86, 17, 4),
      line('M82 17h8M86 13v8'),
    ],
  ),
  colonyGeneralStore: civic('Empório colonial · loja e depósito', 20, 18, [
    ...shell(8, 12, 84, 66),
    ...shell(16, 19, 45, 45),
    ...plate(23, 45, 31, 12),
    ...canopy(65, 56, 27, 14),
    ...canopy(8, 78, 84, 12),
    ...steps(35, 90, 30),
    rect(22, 70, 45, 4, 1),
    fine('M25 72h39'),
    ...pipe('M91 30H97V61H92'),
  ]),
};

