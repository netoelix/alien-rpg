import { line, rect, circle } from './plan-shapes.js';
import { building, heavy, fine, plate, pipe, grille } from './colony-architecture.js';

// Civil roofs keep only structure and access. Plant machinery is part of the
// industrial process; optional roof fans, skylights and dishes stay in the accessories.
const pod = (x, y, w, h) => [
  heavy(
    `M${x + 4} ${y}H${x + w - 4}L${x + w} ${y + 4}V${y + h - 4}L${x + w - 4} ${y + h}H${x + 4}L${x} ${y + h - 4}V${y + 4}Z`,
  ),
  line(
    `M${x + 5} ${y + 2}H${x + w - 5}L${x + w - 2} ${y + 5}V${y + h - 5}L${x + w - 5} ${y + h - 2}H${x + 5}L${x + 2} ${y + h - 5}V${y + 5}Z`,
  ),
];
const canopy = (x, y, w, h = 8) => [
  ...plate(x, y, w, h),
  fine(`M${x + 3} ${y + 2}v${h - 4}M${x + w - 3} ${y + 2}v${h - 4}`),
];
const mark = (x, y, size = 10) => [
  { ...line(`M${x - size / 2} ${y}h${size}M${x} ${y - size / 2}v${size}`), strokeWidth: 1.7 },
];
const dock = (x, y, w, h) => [
  ...plate(x, y, w, h),
  ...[0.25, 0.5, 0.75].map((t) => fine(`M${x + 2} ${y + h * t}h${w - 4}`)),
  rect(x - 1, y + 2, 2, h - 4),
  rect(x + w - 1, y + 2, 2, h - 4),
];
const asset = (name, w, h, category, shapes) => building(name, w, h, category, shapes);
const medical = (name, w, h, shapes) => asset(name, w, h, 'settlement-care', shapes);
const industry = (name, w, h, shapes) => asset(name, w, h, 'settlement', shapes);
const service = (name, w, h, shapes) => asset(name, w, h, 'settlement-services', shapes);

export const colonyInfrastructure = {
  colonyLaboratory: medical('Laboratório colonial · núcleo e alas isoladas', 32, 26, [
    ...pod(5, 24, 29, 45),
    ...pod(67, 13, 28, 34),
    ...pod(67, 55, 28, 34),
    ...plate(31, 38, 40, 14),
    ...plate(56, 65, 15, 12),
    heavy('M42 17H57L68 28V66L57 78H42L31 66V28Z'),
    line('M43 22H55L63 30V64L55 73H43L36 64V30Z'),
    ...plate(40, 35, 19, 23),
    fine('M9 35h21M9 56h21M72 24h18M72 36h18M72 66h18M72 77h18'),
    ...canopy(39, 78, 22, 12),
    ...[14, 23].map((x) => rect(x, 70, 4, 9)),
  ]),
  colonyAdministration: asset(
    'Administração colonial · alas em chevron',
    36,
    28,
    'settlement-living',
    [
      heavy('M5 16L15 6L50 36L85 6L95 16V43L66 68H34L5 43Z'),
      line('M10 18L15 12L50 42L85 12L90 18V40L64 63H36L10 40Z'),
      line('M15 18L42 43M85 18L58 43'),
      ...[0, 1, 2].flatMap((i) => [
        fine(`M${13 + i * 8} ${31 + i * 7}l8-9M${87 - i * 8} ${31 + i * 7}l-8-9`),
      ]),
      ...pod(33, 45, 34, 40),
      ...plate(39, 52, 22, 22),
      ...canopy(27, 85, 46, 9),
      fine('M35 97h30'),
    ],
  ),
  colonyClinic: medical('Posto médico · ala de atendimento e triagem', 20, 16, [
    heavy('M12 8H55V45H89L95 51V84L89 90H12L6 84V14Z'),
    line('M14 12H51V49H87L91 53V82L87 86H14L10 82V16Z'),
    ...plate(19, 19, 25, 24),
    ...mark(31.5, 31, 14),
    line('M13 54H46M55 54v28M73 54v28'),
    ...canopy(19, 90, 30),
    ...canopy(80, 63, 18, 12),
    fine('M15 14h7M45 77h6'),
  ]),
  colonyHospital: medical('Hospital colonial · núcleo e quatro alas', 52, 40, [
    ...pod(32, 5, 36, 90),
    ...pod(5, 28, 90, 44),
    ...[9, 77].flatMap((x) => [fine(`M${x} 33v34M${x + 7} 33v34M${x + 14} 33v34`)]),
    fine('M36 15h28M36 23h28M36 79h28M36 87h28'),
    heavy('M40 31H60L69 40V60L60 69H40L31 60V40Z'),
    line('M42 36H58L64 42V58L58 64H42L36 58V42Z'),
    ...mark(50, 50, 15),
    ...canopy(39, 94, 22, 6),
    ...canopy(1, 41, 9, 18),
    rect(6, 76, 19, 9, 1),
    fine('M9 80h13'),
  ]),
  colonySecurity: medical('Posto de segurança · pátio protegido', 28, 24, [
    heavy('M12 6H88L95 13V88H70V35H30V88H5V13Z'),
    line('M14 10H86L91 15V84H74V31H26V84H9V15Z'),
    ...pod(34, 12, 32, 15),
    ...[6, 75].flatMap((x) => [
      ...pod(x, 6, 19, 20),
      ...pod(x, 70, 19, 22),
      ...plate(x + 5, 11, 9, 10),
    ]),
    fine('M12 37h11M12 51h11M77 37h11M77 51h11'),
    // A separate open gate across the court; no solid floor covering it.
    rect(31, 83, 4, 8),
    rect(65, 83, 4, 8),
    line('M35 86H65'),
    ...canopy(39, 31, 22, 9),
  ]),
  colonyColdStore: industry('Armazém refrigerado · câmaras escalonadas', 34, 26, [
    ...pod(6, 9, 43, 68),
    ...pod(49, 24, 44, 53),
    line('M12 16H43V70H12ZM55 31H87V70H55Z'),
    ...[23, 35, 47, 59].map((y) => fine(`M13 ${y}h29`)),
    ...[40, 52, 64].map((y) => fine(`M56 ${y}h30`)),
    ...dock(13, 77, 27, 17),
    ...dock(58, 77, 26, 17),
    // Insulated external service spine, free roof surfaces.
    ...pipe('M50 8H80V20M5 21H2V66H5'),
    ...plate(55, 8, 23, 12),
  ]),
  colonyWaterPlant: service('Tratamento de água · decantadores e filtros', 42, 32, [
    ...pipe('M26 29H75V72H26M51 12V90'),
    ...[29, 72].flatMap((y) => [
      { tag: 'ellipse', cx: 26, cy: y, rx: 17, ry: 22, strokeWidth: 1.3 },
      { tag: 'ellipse', cx: 26, cy: y, rx: 14.5, ry: 19 },
      line(`M10 ${y}H42`),
      circle(26, y, 2),
      fine(`M16 ${y - 8}q5-3 10 0t10 0M16 ${y + 8}q5-3 10 0t10 0`),
    ]),
    ...pod(61, 8, 33, 83),
    ...[16, 36, 56].flatMap((y) => [...plate(67, y, 21, 14), ...grille(70, y + 3, 15, 8)]),
    ...canopy(67, 90, 20, 8),
  ]),
  colonySubstation: service('Subestação elétrica · barramentos e transformadores', 30, 24, [
    // Open yard, not a generic opaque building.
    line('M5 88V7H95V88M5 88H37M63 88H95'),
    fine('M8 85V10H92V85'),
    ...[12, 58].flatMap((x) => [
      ...pod(x, 30, 30, 42),
      ...grille(x + 3, 35, 8, 31),
      ...grille(x + 19, 35, 8, 31),
      ...plate(x + 11, 38, 8, 24),
      ...[x + 6, x + 15, x + 24].flatMap((cx) => [
        circle(cx, 25, 3),
        circle(cx, 25, 1.4),
        line(`M${cx} 28v5`),
      ]),
    ]),
    ...[18, 24, 30, 64, 70, 76].map((x) => line(`M${x} 14v7`)),
    ...pipe('M15 14H85M27 72V80H73V72'),
    ...pod(37, 84, 26, 14),
  ]),
  colonyGarage: industry('Oficina colonial · três baias e anexo em L', 40, 28, [
    heavy('M10 9H64V28H91L96 33V77H5V14Z'),
    line('M12 13H60V32H89L92 35V73H9V16Z'),
    ...[34, 64].map((x) => line(`M${x} 35V71`)),
    fine('M13 20h43M14 45h16M38 45h22M68 45h20M14 61h16M38 61h22M68 61h20'),
    ...plate(21, 16, 28, 9),
    ...[9, 38, 67].flatMap((x) => dock(x, 77, 24, 19)),
  ]),
  colonyComms: medical('Estação de comunicações · torre e alas radiais', 30, 30, [
    ...[0, 120, 240].flatMap((angle) => [
      ...pod(38, 4, 24, 40).map((s) => ({ ...s, transform: `rotate(${angle} 50 50)` })),
      { ...line('M42 12H58M42 24H58'), transform: `rotate(${angle} 50 50)` },
    ]),
    { ...circle(50, 50, 24), strokeWidth: 1.3 },
    circle(50, 50, 20),
    circle(50, 50, 15),
    // An empty raised mount accepts the independent dish asset.
    ...plate(42, 42, 16, 16),
    fine('M50 28v4M28 50h4M68 50h4M50 68v4'),
  ]),
  colonyHangar: industry('Hangar industrial · nave abobadada', 40, 28, [
    heavy('M14 8H77L87 19V77H5V19Z'),
    line('M16 12H75L82 22V72H10V22Z'),
    line('M19 15V71M73 15V71M46 12V72'),
    ...[23, 35, 47, 59].map((y) => fine(`M10 ${y + 3}Q46 ${y - 3} 82 ${y + 3}`)),
    ...plate(31, 33, 30, 15),
    ...dock(10, 77, 72, 18),
    ...pod(87, 26, 11, 39),
    fine('M90 36h5M90 53h5'),
  ]),
  colonyFactory: industry('Usina de processamento · reatores e nave técnica', 42, 30, [
    ...pipe('M41 24H78V76H41'),
    ...pod(5, 8, 43, 80),
    line('M11 16V80M42 16V80M15 16H38M15 80H38'),
    ...[23, 38, 53, 68].map((y) => fine(`M12 ${y}h29`)),
    ...plate(17, 33, 20, 26),
    ...[27, 73].flatMap((y) => [
      { tag: 'ellipse', cx: 77, cy: y, rx: 17, ry: 22, strokeWidth: 1.4 },
      { tag: 'ellipse', cx: 77, cy: y, rx: 14, ry: 18 },
      line(`M77 ${y - 18}v36M63 ${y}h28`),
      circle(77, y, 4),
      ...[y - 10, y - 5, y, y + 5, y + 10].map((v) => fine(`M56 ${v}h5`)),
    ]),
    ...dock(12, 88, 29, 10),
  ]),
  colonyMarket: asset('Mercado coberto · pavilhão de duas naves', 32, 24, 'settlement-living', [
    // Roofs only. The middle is open for a separately drawn public walkway.
    ...[5, 57].flatMap((x) => [
      heavy(`M${x + 5} 8H${x + 33}L${x + 38} 14V86L${x + 33} 92H${x + 5}L${x} 86V14Z`),
      line(`M${x + 6} 12H${x + 32}L${x + 34} 16V84L${x + 32} 88H${x + 6}L${x + 4} 84V16Z`),
      line(`M${x + 19} 12V88`),
      ...[27, 43, 59, 75].map((y) => fine(`M${x + 4} ${y}l15-4 15 4`)),
    ]),
    ...canopy(42, 8, 16, 10),
    ...canopy(42, 82, 16, 10),
  ]),
  colonySilo: industry('Silos de armazenamento · coroas e passarela', 24, 20, [
    ...plate(46, 12, 8, 76),
    ...[
      [25, 27],
      [75, 27],
      [25, 73],
      [75, 73],
    ].flatMap(([x, y]) => [
      { tag: 'ellipse', cx: x, cy: y, rx: 17, ry: 20.4, strokeWidth: 1.3 },
      { tag: 'ellipse', cx: x, cy: y, rx: 14, ry: 16.8 },
      ...[0, 60, 120, 180, 240, 300].map((a) => {
        const t = (a * Math.PI) / 180;
        return line(
          `M${x + 4 * Math.cos(t)} ${y + 4.8 * Math.sin(t)}L${x + 14 * Math.cos(t)} ${y + 16.8 * Math.sin(t)}`,
        );
      }),
      { tag: 'ellipse', cx: x, cy: y, rx: 4, ry: 4.8 },
      ...[y - 9, y - 4, y + 1, y + 6].map((v) => fine(`M${x - 20} ${v}h3`)),
    ]),
    line('M42 27h16M42 73h16'),
  ]),
  colonyControl: medical('Posto de controle · cabine em cunha', 18, 16, [
    heavy('M12 10H67L94 36V65L67 90H12L6 84V16Z'),
    line('M14 14H65L89 38V63L65 86H14L10 82V18Z'),
    line('M67 20L83 38V63L67 78'),
    fine('M70 28l-3 4M80 39l-5 3M80 61l-5-3M70 72l-3-4'),
    ...plate(23, 31, 29, 35),
    ...canopy(1, 35, 11, 28),
  ]),
};

