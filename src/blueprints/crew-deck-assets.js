import { rect, line, body, circle } from './plan-shapes.js';

const command = (name, w, h, shapes) => ({ name, w, h, category: 'command', shapes });
const quarters = (name, w, h, shapes) => ({ name, w, h, category: 'quarters', shapes });

const pilotControls = (x) => [
  rect(x, 20, 23, 20, 3),
  rect(x + 3, 23, 17, 11, 2),
  line('M' + (x + 4) + ' 30h5l3-3 3 3h4'),
  rect(x + 8, 52, 7, 15, 2),
  body('M' + (x + 1) + ' 49h4v7l6 3 7-3v-7h4v11l-11 5-10-5Z'),
];

export const crewDeckAssets = {
  recorderCradle: command('Berço blindado do gravador de voo', 1.5, 1.18, [
    body('M3 18L16 3H84L97 18V82L84 97H16L3 82Z'),
    rect(9, 13, 82, 74, 6), rect(24, 25, 52, 50, 3),
    ...[12, 79].flatMap(x=>[rect(x,31,9,38,2),circle(x+4.5,39,2),circle(x+4.5,61,2)]),
    line('M27 19H73M27 81H73M33 87V96M67 87V96M44 91H56'),
  ]),
  laundryDryer: {
    name: 'Secadora de bordo · tambor ventilado', category: 'sanitary', w: 1.1, h: 1,
    shapes: [
      rect(2, 3, 96, 94, 5), rect(8, 9, 84, 15, 2),
      rect(14, 13, 31, 7, 1), circle(72, 16, 4), circle(84, 16, 4),
      rect(9, 29, 82, 57, 6), circle(50, 57, 24), circle(50, 57, 20),
      ...[41, 50, 59].map(x=>line(`M${x} 68q-5 -5 0 -10t0 -11`)),
      line('M16 91H84M17 41V73M83 41V73'),
    ],
  },
  laundryCart: {
    name: 'Carrinho de roupa · cesto de lona', category: 'sanitary', w: .8, h: 1.1,
    shapes: [
      rect(6, 9, 88, 87, 7), rect(12, 14, 76, 77, 5),
      line('M22 9V3H78V9M13 22L25 33M86 22L74 33M13 83L24 73M86 83L75 73'),
      body('M25 33L57 23L72 35L79 58L59 77L33 81L19 58Z'),
      line('M25 33L48 46L59 77M48 46L72 35M31 66L45 61L39 48'),
    ],
  },
  gymRower: {
    name: 'Remo ergométrico · banco deslizante', category: 'fitness', w: .8, h: 2.4,
    shapes: [
      rect(9, 7, 82, 5, 2), rect(13, 91, 74, 5, 2), rect(42, 23, 16, 68, 2),
      rect(29, 2, 42, 25, 6), rect(36, 5, 28, 18, 5),
      ...[8, 11, 14, 17, 20].map(y=>line(`M40 ${y}h20`)),
      rect(8, 30, 84, 3, 1), rect(13, 38, 24, 14, 3), rect(63, 38, 24, 14, 3),
      line('M13 44H37M63 44H87M50 33V60M50 75V89'),
      body('M21 62Q50 58 79 62V73Q50 77 21 73Z'),
    ],
  },
  captainBerth: quarters('Cama de comando · cabeceira e nichos', 1.6, 2.35, [
    rect(2, 2, 96, 96, 5), rect(6, 5, 88, 14, 2),
    rect(10, 8, 18, 8, 1), rect(72, 8, 18, 8, 1), line('M33 10H67M33 14H67'),
    rect(7, 21, 86, 73, 6), rect(20, 24, 60, 14, 4),
    line('M7 44H93M7 49H93M13 50V86Q13 90 20 90H80Q87 90 87 86V50M7 82H93'),
  ]),
  twinFlightDeck: command('Posto duplo de pilotagem', 3.1, 1.35, [
    body('M2 23L11 8H89L98 23V85H89L81 72H62L58 88H42L38 72H19L11 85H2Z'),
    ...pilotControls(13),
    ...pilotControls(64),
    rect(44, 22, 12, 45, 2),
    line('M47 28v22m5-22v22'),
    rect(45, 36, 4, 7, 1),
    rect(50, 40, 4, 7, 1),
    line('M7 28v31M93 28v31'),
  ]),
  arcCommandDesk: command('Console de comando em arco', 3.4, 1.65, [
    body('M2 79Q6 12 50 8Q94 12 98 79L79 90Q75 42 50 39Q25 42 21 90Z'),
    body('M12 55Q16 36 29 26L33 37Q24 46 22 62Z'),
    body('M36 22Q50 15 64 22L61 34Q50 29 39 34Z'),
    body('M71 26Q84 36 88 55L78 62Q76 46 67 37Z'),
    line('M8 72l11 5M81 77l11-5M42 25q8-3 16 0'),
    circle(15, 66, 2),
    circle(85, 66, 2),
  ]),
  damageControlBoard: command('Estação de controle de avarias', 1.9, 0.95, [
    rect(2, 5, 96, 90, 4),
    rect(7, 12, 59, 55, 3),
    rect(11, 16, 51, 47, 2),
    line('M15 36l7-9h28l8 9-8 13H22ZM25 28v20m11-20v20m11-20v20M16 37h40'),
    ...[16, 32, 48].map((y) => rect(73, y, 16, 8, 1)),
    ...[12, 24, 36, 48, 60].map((x) => rect(x, 76, 7, 9, 1)),
    circle(83, 78, 6),
  ]),
  curtainBerth: quarters('Beliche de bordo com cortina', 2.25, 1.05, [
    rect(2, 4, 96, 92, 5),
    rect(7, 10, 86, 76, 7),
    rect(12, 17, 18, 55, 5),
    line('M37 14v66M87 16v61'),
    rect(4, 85, 92, 7, 2),
    body('M58 82Q64 73 68 81Q72 72 77 80Q82 72 86 81L94 77V93H58Z'),
    line('M65 84v6m8-7v7m9-7v7M9 7v6m83-6v6'),
  ]),
  foldingCabinDesk: quarters('Escrivaninha rebatível de cabine', 1.25, 1.15, [
    rect(5, 6, 90, 9, 1),
    rect(8, 15, 84, 40, 3),
    rect(17, 16, 11, 5, 1),
    rect(72, 16, 11, 5, 1),
    body('M20 29l23-3 2 14-23 3Z'),
    line('M53 44h23M15 50h70'),
    rect(28, 60, 44, 33, 6),
    rect(30, 84, 40, 10, 3),
    line('M23 60v23m54-23v23M35 55v6m30-6v6'),
  ]),
  lockerSeatBank: quarters('Banco com gavetões de tripulação', 2.1, 0.7, [
    rect(2, 8, 96, 83, 4),
    rect(5, 13, 90, 10, 2),
    ...[5, 36, 67].flatMap((x) => [
      rect(x, 27, 28, 40, 4),
      rect(x, 72, 28, 14, 1),
      rect(x + 8, 75, 12, 4, 1),
    ]),
  ]),
};
