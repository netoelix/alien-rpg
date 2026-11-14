import { line, rect, circle, body } from './plan-shapes.js';
import {
  fine,
  heavy,
  place,
  ribs,
  grille,
  pipe,
  airlock,
  plate,
  building,
} from './colony-architecture.js';
// Distinct footprints and permanent machinery. Clear terraces accept separate accessories.
export const colonyStudies = {
  colonyFrontierHabitat: building('Habitação de fronteira', 28, 20, 'settlement-living', [
    heavy('M7 18L15 10H37L45 18V35H55V18L63 10H85L93 18V76L85 84H63L55 76V53H45V76L37 84H15L7 76Z'),
    line('M11 20L17 14H35L41 20V74L35 80H17L11 74ZM59 20L65 14H83L89 20V74L83 80H65L59 74Z'),
    ...[24, 33, 62, 71].flatMap((y) => [line('M11 ' + y + 'H41'), line('M59 ' + y + 'H89')]),
    ...plate(15, 38, 22, 19),
    ...plate(63, 38, 22, 19),
    line('M45 39H55M45 49H55'),
    ...airlock(44, 53),

    ...[19, 32, 66, 79].map((x) => fine('M' + x + ' 85v5h5v-5')),
  ]),
  colonyOctagonalCommand: building('Comando octogonal', 34, 30, 'settlement-living', [
    heavy('M32 8H63L77 22V34H94V64H76V77L63 90H32L18 76V62H5V32H18V22Z'),
    line('M34 12H61L72 24V73L61 85H34L23 74V24Z'),
    heavy('M37 20H58L65 28V62L57 70H37L29 62V28Z'),
    line('M39 24H56L61 30V59L55 65H39L33 59V30Z'),
    ...plate(37, 31, 20, 24),

    line('M25 27l7 3M23 38h6M23 49h6M25 63l7-3M61 27l9-3M65 39h7M65 50h7M62 63l8 4'),
    ...airlock(41, 85),
    ...plate(36, 74, 23, 7),
  ]),
  colonyRadialProcessor: building('Processador atmosférico radial', 80, 80, 'settlement', [
    ...Array.from({ length: 8 }, (_, i) =>
      place(
        [
          heavy('M43 4H57L61 22L56 30H44L39 22Z'),
          ...grille(45, 7, 10, 15),
          ...pipe('M47 28V36M53 28V36'),
        ],
        'rotate(' + i * 45 + ' 50 50)',
      ),
    ),
    heavy('M35 24H65L76 35V65L65 76H35L24 65V35Z'),
    line('M37 29H63L71 37V63L63 71H37L29 63V37Z'),
    ...Array.from({ length: 8 }, (_, i) =>
      place([rect(46, 29, 8, 7), fine('M48 30v5M52 30v5')], 'rotate(' + i * 45 + ' 50 50)'),
    ),
    { ...circle(50, 50, 17), strokeWidth: 1.4 },
    circle(50, 50, 13),
    circle(50, 50, 8),
    ...Array.from({ length: 12 }, (_, i) =>
      place([line('M50 34V38')], 'rotate(' + i * 30 + ' 50 50)'),
    ),
    { ...circle(50, 50, 6), fill: '#06130e' },
    ...airlock(44, 77),
  ]),
  colonyShieldedReactor: building('Contenção de reator', 45, 38, 'settlement', [
    heavy('M24 8H58L74 24V59L58 75H24L8 59V24Z'),
    ...Array.from({ length: 8 }, (_, i) =>
      place([heavy('M37 3H45V12H37Z'), line('M39 4v7M43 4v7')], 'rotate(' + i * 45 + ' 41 41)'),
    ),
    { ...circle(41, 41, 29), strokeWidth: 1.6 },
    circle(41, 41, 25),
    circle(41, 41, 20),
    ...Array.from({ length: 8 }, (_, i) =>
      place([line('M41 17V22')], 'rotate(' + i * 45 + ' 41 41)'),
    ),
    heavy('M34 32H48L53 37V46L48 51H34L29 46V37Z'),
    circle(41, 41, 7),
    fine('M36 38h10M36 41h10M36 44h10'),
    heavy('M74 30H94V69H74Z'),
    ...grille(78, 34, 12, 18),
    ...plate(78, 56, 12, 9),
    ...pipe('M65 23H87V30M64 62H70V80H43'),
    ...grille(22, 80, 37, 12),
    ...airlock(12, 68),
  ]),
  colonyVaultHydroponics: building('Hidroponia em galerias', 48, 36, 'agriculture', [
    heavy('M4 72H96V88H4Z'),
    ...airlock(44, 87),
    ...[9, 37, 65].flatMap((x) => [
      heavy(
        'M' +
          x +
          ' 70V20Q' +
          x +
          ' 8 ' +
          (x + 12) +
          ' 8Q' +
          (x + 24) +
          ' 8 ' +
          (x + 24) +
          ' 20V70Z',
      ),
      line(
        'M' +
          (x + 3) +
          ' 67V20Q' +
          (x + 3) +
          ' 12 ' +
          (x + 12) +
          ' 12Q' +
          (x + 21) +
          ' 12 ' +
          (x + 21) +
          ' 20V67Z',
      ),
      ...[23, 33, 43, 53, 63].map((y) => line('M' + (x + 1) + ' ' + y + 'h22')),
      line('M' + (x + 12) + ' 12V68'),
      ...[28, 48].map((y) =>
        fine('M' + (x + 5) + ' ' + y + 'l3-3M' + (x + 17) + ' ' + (y + 7) + 'l3-3'),
      ),
      rect(x + 6, 73, 12, 8),
    ]),
    ...pipe('M8 84H91'),
  ]),
  colonyBarrelWarehouse: building('Armazém de cobertura nervurada', 44, 30, 'settlement', [
    heavy('M14 8H78L87 18V72L78 81H14L5 72V18Z'),
    line('M17 12H75L82 21V68L75 76H17L10 68V21Z'),
    ...[20, 30, 40, 50, 60, 70].flatMap((x) => [
      line('M' + x + ' 13V75'),
      fine('M' + (x + 2) + ' 15V73'),
    ]),
    heavy('M28 36H66V51H28Z'),
    ...plate(30, 38, 34, 11),
    ...[16, 43, 70].flatMap((x) => [rect(x, 81, 17, 13), ...ribs(x + 2, 84, 13, 7, 6)]),
    heavy('M87 27H98V65H87Z'),
    ...grille(90, 31, 5, 14),
    ...airlock(85, 65),
  ]),
};
// Accessories are separate objects, not painted permanently into the roofs.
export const colonyRoofAccessories = {
  colonyRoofDish: building('Parabólica de cobertura', 5, 5, 'settlement-services', [
    ...plate(29, 65, 42, 26),
    ...ribs(35, 69, 30, 16, 4),
    heavy('M22 28Q50 7 78 28Q90 49 67 67Q49 79 29 64Q11 50 22 28Z'),
    line('M26 31Q50 14 74 31Q82 48 64 61Q48 70 32 60Q18 47 26 31Z'),
    line('M27 35L50 48L73 35M50 48V68'),
    circle(50, 48, 4),
    ...pipe('M50 48L58 24'),
    circle(58, 23, 3),
  ]),
  colonyRoofSolar: building('Painéis solares de cobertura', 7, 4, 'settlement-services', [
    ...plate(8, 10, 84, 75),
    ...plate(11, 13, 36, 66),
    ...plate(53, 13, 36, 66),
    ...[19, 27, 35, 61, 69, 77].map((x) => fine('M' + x + ' 15V77')),
    ...[25, 37, 49, 61].map((y) => fine('M13 ' + y + 'H45M55 ' + y + 'H87')),
    line('M16 85v8h15v-8M69 85v8h15v-8'),
    fine('M48 18h4M48 72h4'),
  ]),
  colonyRoofCooling: building('Condensador de cobertura', 5, 3, 'settlement-services', [
    ...plate(5, 16, 90, 68),
    ...grille(10, 23, 18, 53),
    ...[48, 77].flatMap((x) => [
      circle(x, 49, 12),
      circle(x, 49, 9),
      circle(x, 49, 2),
      ...Array.from({ length: 4 }, (_, i) =>
        place([body('M' + x + ' 47q-9-8-7 0q3 6 7 4Z')], 'rotate(' + i * 90 + ' ' + x + ' 49)'),
      ),
    ]),
    fine('M34 77H88M34 20H88'),
    ...pipe('M95 42H99V58H95'),
  ]),
};


