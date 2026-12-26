import { rect as r, line as l, body as b, circle as c } from './plan-shapes.js';

const entry =
  (category) =>
  (name, w, h, ...shapes) => ({ category, name, w, h, shapes });
const horror = entry('horror'),
  clue = entry('investigation');
const stain = (d, fill = '#c35349') => ({ ...b(d), fill, stroke: 'none' });
const drop = (x, y, radius) => ({ ...c(x, y, radius), fill: '#c35349', stroke: 'none' });
const track = (x, y, angle) => ({
  ...stain(
    'M-4 9 Q-8 4 -5 -2 L-10 -13 L-3 -7 L0 -19 L3 -6 L10 -12 L5 0 Q7 6 2 10 L0 15Z',
    'currentColor',
  ),
  transform: `translate(${x} ${y}) rotate(${angle})`,
});
export const evidenceAssets = {
  clawScars: horror(
    'Marcas de garras · chapa rasgada',
    1.2,
    1,
    ...[0, 1, 2, 3].map((i) => ({
      ...stain('M5 76 Q27 27 62 3 Q34 30 15 65 L12 62Z', 'currentColor'),
      transform: `translate(${i * 11} ${[6, 1, 7, 19][i]})`,
    })),
    l('M7 53L14 44M54 65L48 78M70 55L62 68M32 89L36 80'),
  ),
  driedPool: horror(
    'Sangue seco · poça e respingos',
    1.4,
    1.15,
    stain(
      'M16 52Q2 30 30 31L21 14L41 26Q64 1 68 30Q91 21 82 44L97 39L81 55Q93 79 64 72L61 95L53 79Q30 94 29 72Q6 76 16 52Z',
    ),
    stain('M23 52Q16 34 42 37Q57 15 65 43Q84 56 61 64Q31 80 23 52Z', '#863c37'),
    drop(12, 19, 4),
    drop(17, 9, 2),
    drop(85, 81, 4),
    drop(92, 90, 2),
    drop(6, 66, 2),
    drop(74, 9, 3),
  ),
  bloodyPrint: horror(
    'Sangue · marca de mão',
    0.28,
    0.36,
    stain(
      'M29 75L8 51Q4 42 13 44L28 54L20 17Q22 10 28 14L39 44L37 6Q42 0 46 6L51 41L56 8Q63 3 65 11L62 44L76 19Q85 16 82 26L72 54Q76 66 61 78L55 96L53 79L43 88L43 79Z',
    ),
    drop(66, 87, 3),
    drop(90, 48, 2),
    drop(26, 86, 2),
  ),
  acidBreach: horror(
    'Corrosão ácida · perfuração do piso',
    1.6,
    1.45,
    {
      ...b(
        'M10 41L27 32L24 19L44 23L59 10L63 29L84 24L79 49L94 60L69 68L66 87L50 78L27 92L29 70L9 65L21 54Z',
      ),
      fill: '#061612',
      stroke: '#c7df72',
    },
    {
      ...l(
        'M25 45L38 40L36 32L52 36L57 28L62 41L71 39L66 53L76 57L57 61L53 70L44 64L35 72L38 56L24 58Z',
      ),
      stroke: '#c7df72',
    },
    c(14, 23, 4),
    c(8, 32, 2),
    c(82, 76, 5),
    c(90, 83, 2),
    c(36, 9, 3),
  ),
  unknownTracks: horror(
    'Pegadas alienígenas · três dedos',
    0.85,
    1.7,
    track(29, 79, -19),
    track(67, 52, 15),
    track(35, 23, -8),
  ),
  brokenGrille: horror(
    'Ventilação · grade arrombada',
    1.3,
    0.9,
    r(3, 5, 94, 90, 4),
    r(9, 13, 82, 74, 2),
    l(
      'M16 13V87M24 13V47L17 62M24 87L29 71M33 13L34 30L25 43M33 87L39 69L46 65M42 13L45 26L40 34M42 87L51 73M51 13L57 26M51 87L58 77M60 13L65 36L74 41M60 87L67 63M69 13L70 32M69 87L78 52M78 13L82 43M78 87V68M85 13V87',
    ),
  ),
  voiceLog: clue(
    'Gravador de voz · fita',
    0.25,
    0.39,
    r(4, 2, 92, 96, 7),
    r(12, 9, 76, 37, 3),
    c(32, 26, 10),
    c(68, 26, 10),
    l('M32 16H68M32 36H68M14 57H85M14 63H85M14 69H85M38 78V91M61 78V91'),
    r(12, 77, 76, 15, 2),
    drop(25, 84, 4),
  ),
  accessPass: clue(
    'Cartão de acesso · identificação',
    0.3,
    0.25,
    r(2, 3, 96, 94, 6),
    r(40, 9, 20, 6, 2),
    r(10, 26, 30, 47, 2),
    c(25, 42, 7),
    l('M14 68Q25 47 36 68M48 30H88M48 41H77M48 58H89M48 67H70M10 82H90M10 87H90'),
  ),
  flightRecorder: clue(
    'Caixa-preta · registrador de voo',
    0.66,
    0.48,
    b('M4 15H80L87 24V76L80 85H4Z'),
    r(10, 22, 64, 56, 4),
    r(18, 33, 46, 33, 3),
    l(
      'M24 42H58M24 50H58M24 58H41M15 15V7H66V15M15 85V93H66V85M87 31H97V69H87M81 35V65M90 40H96M90 60H96',
    ),
  ),
  classifiedFile: clue(
    'Documentos confidenciais · pasta lacrada',
    0.48,
    0.37,
    b('M4 13H38L46 21H94V92H4Z'),
    r(13, 5, 75, 79),
    b('M4 28H98L92 94H4Z'),
    l('M14 36H46V48H14ZM38 66L78 48L82 63L42 81ZM46 70L74 57M18 83H29'),
  ),
  sampleCase: clue(
    'Maleta de evidências · amostras',
    0.72,
    0.54,
    r(3, 4, 94, 84, 7),
    r(9, 11, 82, 69, 3),
    l('M35 88V97H65V88M16 43H85M18 38H83'),
    ...[17, 36, 55, 74].flatMap((x) => [
      r(x, 18, 11, 54, 5),
      r(x - 1, 17, 13, 10, 1),
      l(`M${x + 3} 59v6`),
    ]),
  ),
  dataCartridge: clue(
    'Cartucho de dados · memória da nave',
    0.32,
    0.3,
    b('M5 5H79L95 21V95H5Z'),
    r(14, 14, 57, 32, 2),
    l('M21 22H63M21 30H49M21 38H40M17 95V66H83V95M80 32V48'),
    ...[24, 34, 44, 54, 64, 74].map((x) => r(x, 72, 4, 17)),
  ),
};
