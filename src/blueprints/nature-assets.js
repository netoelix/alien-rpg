import { body, line, circle } from './plan-shapes.js';
import { building, fine, heavy, place } from './colony-architecture.js';

const piece = (name, w, h, shapes) => building(name, w, h, 'garden', shapes);
const stone = (name, w, h, outline, faces, grain) =>
  piece(name, w, h, [heavy(outline), line(faces), fine(grain)]);
const leaf = (angle, length = 40, width = 12) =>
  place(
    [
      body(
        `M50 50Q${50 - width} ${50 - length * 0.65} 50 ${50 - length}Q${50 + width} ${50 - length * 0.65} 50 50Z`,
      ),
      fine(`M50 49V${53 - length}M50 ${50 - length * 0.35}l-${width*.2}-3M50 ${50 - length * 0.55}l${width*.2}-3`),
    ],
    `rotate(${angle} 50 50)`,
  );
const frond = (angle) =>
  place(
    [
      ...Array.from({ length: 5 }, (_, i) => {
        const y = 17 + i * 6,
          width = 5 + i * 2;
        return [
          body(
            `M50 ${y + 8}Q${50 - width - 7} ${y + 4} ${50 - width} ${y - 4}Q49 ${y} 50 ${y + 8}Z`,
          ),
          body(
            `M50 ${y + 8}Q${50 + width + 7} ${y + 4} ${50 + width} ${y - 4}Q51 ${y} 50 ${y + 8}Z`,
          ),
        ];
      }).flat(),
      line('M50 52V15'),
    ],
    `rotate(${angle} 50 50)`,
  );

export const natureAssets = {
  natureRiverStone: stone(
    'Rocha · seixo erodido',
    2,
    1.5,
    'M9 33Q16 7 44 5Q75 1 91 28Q103 58 79 82Q49 102 21 83Q1 66 9 33Z',
    'M19 36Q25 17 47 15Q74 13 83 34Q94 58 72 75Q48 88 27 73Q13 59 19 36Z',
    'M26 40Q30 27 44 24M30 69Q49 80 65 70M84 44L83 55',
  ),
  natureSplitBoulder: stone(
    'Rocha · bloco fraturado',
    3,
    2.8,
    'M8 28L30 5L70 9L94 35L87 76L61 95L22 86L4 58Z',
    'M30 5L43 30L27 55L43 75L22 86M70 9L62 31L73 54L61 95M43 30L62 31M27 55L10 55M43 75L70 80',
    'M20 30L30 20M73 22L83 34M75 63L72 74M23 74L31 78',
  ),
  natureLongSlab: stone(
    'Rocha · laje alongada',
    5,
    2,
    'M3 37L18 17L48 9L73 15L96 37L91 70L70 88L34 92L9 70Z',
    'M18 17L24 39L53 28L79 39L91 70M24 39L17 61L34 79L70 75L79 39',
    'M27 48L47 40M37 63L66 58M43 83L60 81M8 47L13 56',
  ),
  natureBasaltBlock: stone(
    'Rocha · basalto angular',
    2.4,
    3.2,
    'M20 5L70 8L92 29L86 77L60 96L14 81L5 35Z',
    'M20 5L32 27L66 29L70 8M32 27L26 68L14 81M66 29L69 70L86 77M26 68L69 70L60 96',
    'M36 32L32 61M72 35L76 62M20 39L17 64M32 79L53 85',
  ),
  natureHookOutcrop: stone(
    'Rocha · afloramento em gancho',
    5,
    4,
    'M4 33L23 8L58 5L87 20L97 48L84 73L64 67L58 45L39 40L30 65L43 87L22 97L5 73Z',
    'M23 8L27 29L58 23L78 34L84 73M27 29L17 49L19 73L43 87M58 23L58 45',
    'M36 16L52 14M74 24L84 33M12 59L13 71M22 80L28 86',
  ),
  natureLayeredRock: stone(
    'Rocha · estratos expostos',
    3.5,
    3,
    'M8 27L33 5L66 10L94 37L87 72L57 95L19 82L4 55Z',
    'M12 33L34 17L65 22L85 40L78 65L55 82L24 72L14 53ZM26 37L39 29L60 33L73 46L62 66L41 70L27 55Z',
    'M13 60L27 80M67 15L80 29M46 39L60 43M39 58L51 62',
  ),
  natureShard: stone(
    'Rocha · fragmento pontiagudo',
    1,
    2,
    'M48 2L88 38L77 83L38 98L9 73L20 28Z',
    'M48 2L51 44L38 98M51 44L88 38M51 44L9 73',
    'M28 35L25 52M63 60L58 78',
  ),
  natureFlatBoulder: stone(
    'Rocha · bloco baixo irregular',
    3,
    2.2,
    'M8 20L32 8L54 15L81 9L95 37L84 62L90 79L58 93L29 81L7 59Z',
    'M18 29L36 21L57 29L77 23L83 42L70 60L75 74L55 80L32 66L19 52Z',
    'M27 34L35 30M51 37L67 32M36 58L54 68M76 48L72 54',
  ),
  natureDryTuft: piece('Vegetação · tufo seco', 1, 1, [
    ...[-65, -40, -18, 8, 35, 62, 100, 145, 185, 230, 280].map((a, i) =>
      leaf(a, 25 + ((i * 7) % 21), 4),
    ),
    circle(50, 50, 4),
  ]),
  natureFern: piece('Vegetação · samambaia aberta', 2, 2, [
    frond(0),
    frond(68),
    frond(140),
    frond(210),
    frond(285),
    circle(50, 50, 5),
    fine('M48 49q-4-5 1-7q7 0 4 7'),
  ]),
  natureDesertRosette: piece('Vegetação · roseta do deserto', 1.8, 1.8, [
    ...Array.from({ length: 9 }, (_, i) => leaf(i * 40, 43 - (i % 3) * 4, 12)),
    ...Array.from({ length: 5 }, (_, i) => leaf(i * 72 + 15, 22, 8)),
    circle(50, 50, 3),
  ]),
  natureDeadwood: piece('Vegetação · árvore seca retorcida', 4, 4, [
    heavy(
      'M46 53L32 40L17 39L7 30L19 34L30 33L22 18L24 5L28 20L40 33L45 42L52 30L49 15L57 4L54 18L60 30L57 44L72 37L79 22L91 15L83 27L80 40L66 48L83 55L96 51L87 61L71 59L60 55L63 72L77 82L79 95L70 86L56 78L51 64L40 76L26 79L17 91L19 79L32 71L41 59L24 58L9 66L4 61L22 51Z',
    ),
    fine('M50 53L37 38L27 22M50 53L57 33M50 53L74 42M50 53L57 74M50 53L34 73M50 53L22 55'),
    circle(50, 53, 5),
  ]),
  natureAlienSpiral: piece('Flora alienígena · roseta espiral', 2.6, 2.6, [
    ...Array.from({ length: 7 }, (_, i) =>
      place(
        [body('M50 51C16 53 5 29 22 8C15 30 35 32 50 51Z'), fine('M46 47Q17 40 22 17')],
        `rotate(${(i * 360) / 7} 50 50)`,
      ),
    ),
    circle(50, 50, 6),
    circle(50, 50, 2),
  ]),
  natureAlienFan: piece('Flora alienígena · leque nervurado', 3, 2.5, [
    heavy(
      'M46 86Q8 79 4 43L12 16L24 23L31 5L43 16L57 3L64 19L81 12L84 31L96 34Q96 70 55 86L55 96H46Z',
    ),
    ...[12, 24, 36, 49, 62, 75, 87].map((x, i) => fine(`M50 85Q${x} 58 ${x} ${i===6?40:22 + (i % 2) * 10}`)),
    fine('M18 48Q49 37 83 47M27 65Q50 55 72 64'),
  ]),
  natureAlienPods: piece('Flora alienígena · bulbos pétreos', 1.7, 1.7, [
    ...[
      [33, 30, 25],
      [68, 40, 22],
      [43, 70, 23],
    ].flatMap(([x, y, r]) => [
      circle(x, y, r),
      line(`M${x - 3} ${y - r + 3}Q${x + 5} ${y} ${x - 2} ${y + r - 3}`),
      fine(`M${x - 15} ${y - 5}l6-5M${x + 9} ${y + 4}l5 3M${x - 10} ${y + 12}l4 2`),
    ]),
  ]),
  natureAlienTrumpet: piece('Flora alienígena · corola tubular', 2, 2, [
    ...Array.from({ length: 6 }, (_, i) => leaf(i * 60 + 20, 46, 5)),
    heavy('M17 28Q30 4 53 13Q80 4 90 33Q102 56 81 72Q68 98 43 86Q14 88 12 63Q1 44 17 28Z'),
    line('M24 33Q35 18 52 23Q72 17 81 37Q91 54 73 66Q65 83 46 76Q24 78 22 59Q12 43 24 33Z'),
    circle(51, 49, 15),
    circle(51, 49, 9),
    fine('M24 33L42 39M52 23L51 34M81 37L65 44M73 66L62 59M46 76L48 64M22 59L36 53'),
  ]),
};


