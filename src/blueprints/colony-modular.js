import { line, rect, circle, body } from './plan-shapes.js';
import { building, fine, heavy, plate, grille, place } from './colony-architecture.js';

const accessory = (name, w, h, shapes) => building(name, w, h, 'settlement-services', shapes);
const structure = (name, w, h, shapes) => building(name, w, h, 'settlement-living', shapes);
// Separate roof fixtures: use ordinary object rotation, scale and layer controls.
export const colonyOptionalRoofs = {
  colonyRoofSkylight: accessory('Claraboia de cobertura · retangular', 4, 2, [
    ...plate(3, 7, 94, 86),
    rect(8, 14, 84, 66),
    ...[29, 50, 71].map((x) => line(`M${x} 14v66`)),
    fine('M12 35l10-14M75 73l12-18M9 88h82'),
  ]),
  colonyRoofOculus: accessory('Claraboia de cobertura · circular', 3, 3, [
    { ...circle(50, 50, 46), strokeWidth: 1.3 },
    circle(50, 50, 40),
    circle(50, 50, 35),
    line('M50 15v70M15 50h70'),
    fine('M25 37l10-10M65 73l9-9'),
    ...[0, 90, 180, 270].flatMap((a) => place([rect(47, 6, 6, 5)], `rotate(${a} 50 50)`)),
  ]),
  colonyRoofGrille: accessory('Grelha de cobertura · independente', 3, 2, [
    ...plate(3, 6, 94, 88),
    ...grille(10, 14, 80, 68),
    ...[12, 88].flatMap((x) => [circle(x, 10, 1), circle(x, 90, 1)]),
  ]),
  colonyRoofExtractor: accessory('Exaustor de cobertura · independente', 2.5, 2.5, [
    ...plate(5, 5, 90, 90),
    ...plate(13, 13, 74, 74),
    circle(50, 50, 30),
    circle(50, 50, 26),
    ...[0, 120, 240].flatMap((a) =>
      place(
        [
          {
            ...body('M49 44C30 20 18 43 32 50Q40 55 49 53Z'),
            fill: 'currentColor',
            strokeWidth: 0.4,
          },
        ],
        `rotate(${a} 50 50)`,
      ),
    ),
    circle(50, 50, 6),
    ...[20, 80].flatMap((x) => [circle(x, 20, 1.5), circle(x, 80, 1.5)]),
  ]),
};

// Shop fronts sit at y=100. Modules fill their physical footprint without invisible
// margins, so a 10 m shop and a 10 m canopy line up numerically without overlap tricks.
const shop = (wide = false) => [
  heavy('M0 0H100V100H0Z'),
  line('M3 3H97V96H3Z'),
  line('M5 91H95M7 94H93'),
  ...[20, 50, 80].map((x) => fine(`M${x} 4v9M${x} 80v9`)),
  ...plate(wide ? 38 : 30, 30, wide ? 24 : 40, 28),
  rect(8, 96, 84, 4),
  fine('M10 98h80'),
];
export const colonyCommerceModules = {
  colonyShopUnit: structure('Loja modular · unidade', 10, 12, shop()),
  colonyShopWide: structure('Loja modular · salão duplo', 20, 12, shop(true)),
  colonyShopCorner: structure('Loja modular · esquina chanfrada', 12, 12, [
    heavy('M0 0H100V65L65 100H0Z'),
    line('M3 3H97V63L63 97H3Z'),
    line('M96 66L66 96M92 66L66 92'),
    ...plate(18, 23, 38, 28),
    fine('M20 4v9M45 4v9M4 25h9M4 50h9'),
  ]),
  colonyCanopyStraight: structure('Marquise modular · reta', 10, 3, [
    body('M0 0H100V100H0Z'),
    line('M0 4H100M0 96H100'),
    fine('M0 15H100M0 85H100'),
    rect(8, 24, 3, 52),
    rect(89, 24, 3, 52),
  ]),
  colonyCanopyCorner: structure('Marquise modular · quina em L', 6, 6, [
    body('M0 0H100V50H50V100H0Z'),
    line('M0 4H96V46H46V100M4 100V4'),
    fine('M0 12H88V38H38V100'),
    rect(16, 16, 6, 6),
  ]),
  colonyCanopyT: structure('Marquise modular · encontro em T', 9, 6, [
    body('M0 0H100V50H66.6667V100H33.3333V50H0Z'),
    line('M0 4H100M0 46H37.3333V100M100 46H62.6667V100'),
    fine('M0 14H100'),
    rect(47, 20, 6, 8),
  ]),
  colonyCanopyEnd: structure('Marquise modular · terminal arredondado', 3, 3, [
    body('M0 0H50A50 50 0 0 1 50 100H0Z'),
    line('M0 4H50A46 46 0 0 1 50 96H0'),
    fine('M0 15H50A35 35 0 0 1 50 85H0'),
  ]),
};

export const colonyDistinctBuildings = {
  colonyElbowResidence: structure('Residência · alas em L', 24, 24, [
    heavy('M12 5H46V55H88L95 62V88L88 95H12L5 88V12Z'),
    line('M14 9H42V59H86L91 64V86L86 91H14L9 86V14Z'),
    line('M15 12V82H88M38 12V63H87'),
    ...[25, 42, 69].map((y) => fine(`M9 ${y}h6M38 ${y}h4`)),
    fine('M29 82v9M49 82v9M69 82v9'),
    ...plate(19, 59, 15, 18),
    heavy('M45 95H68V100H45Z'),
  ]),
  colonyTriwingResidence: structure('Alojamento · três alas radiais', 32, 32, [
    ...[0, 120, 240].flatMap((a) =>
      place(
        [
          heavy('M39 4H61L66 9V46H34V9Z'),
          line('M41 8H59L62 11V43H38V11Z'),
          line('M41 17h18M41 29h18'),
          fine('M42 9v30M58 9v30'),
        ],
        `rotate(${a} 50 50)`,
      ),
    ),
    heavy('M39 37H61L67 48L61 60H39L33 48Z'),
    line('M41 41H59L62 48L59 56H41L38 48Z'),
    ...plate(44, 44, 12, 8),
  ]),
  colonyCircularBar: structure('Bar orbital · salão circular', 24, 24, [
    { ...circle(50, 47, 41), strokeWidth: 1.3 },
    circle(50, 47, 37),
    circle(50, 47, 30),
    ...[0, 45, 90, 135, 180, 225, 270, 315].flatMap((a) =>
      place([line('M50 7v7')], `rotate(${a} 50 47)`),
    ),
    ...plate(38, 34, 24, 18),
    heavy('M33 81H67L74 90V98H26V90Z'),
    line('M30 94H70M35 86H65'),
    rect(37, 88, 26, 3, 1),
  ]),
  colonyWedgeExchange: structure('Entreposto comercial · planta triangular', 30, 26, [
    heavy('M45 5H55L96 82V94H4V82Z'),
    line('M47 10H53L91 83V89H9V83Z'),
    line('M48 17L18 81M52 17L82 81M16 84H84'),
    ...plate(37, 46, 26, 18),
    fine('M28 54l5 3M70 54l-5 3M18 73l6 2M82 73l-6 2'),
    heavy('M30 94H70V100H30Z'),
    fine('M34 97h32'),
  ]),
  colonyCrescentSuites: structure('Pensão e bordel · alas em arco', 32, 26, [
    heavy('M8 81C-2 -12 102 -12 92 81L70 81C78 20 22 20 30 81Z'),
    line('M12 78C3 -5 97 -5 88 78L74 78C78 14 22 14 26 78Z'),
    line('M13 47L28 54M32 19L39 36M68 19L61 36M87 47L72 54'),
    ...plate(41, 17, 18, 10),
    heavy('M30 81H70V92H30Z'),
    line('M34 85H66V89H34Z'),
    rect(38, 93, 24, 5, 1),
  ]),
  colonyCrossClinic: building('Clínica colonial · alas em T', 30, 25, 'settlement-care', [
    heavy('M8 7H92V38H64V94H36V38H8Z'),
    line('M12 11H88V34H60V90H40V34H12Z'),
    fine('M26 12v20M74 12v20M42 56h16M42 74h16'),
    ...plate(41, 14, 18, 16),
    { ...line('M50 17v10M45 22h10'), strokeWidth: 1.6 },
    heavy('M32 94H68V100H32Z'),
  ]),
};

