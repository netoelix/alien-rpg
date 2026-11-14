import { body, line } from './plan-shapes.js';
import { resinWall, resinPatch } from './hive-resin.js';
const fine = (d) => ({ ...line(d), strokeWidth: 0.75 });
const place = (shapes, transform) =>
  shapes.map((s) => ({ ...s, transform: transform + ' ' + (s.transform || '') }));
const membrane = (d) => ({ ...body(d), fillRule: 'evenodd' });
const dark = (d) => ({ ...body(d), fill: '#020a07' });
const cocoonBase = [
  ...place(resinWall, 'scale(1 .42)'),
  membrane(
    'M14 13Q32 21 48 12Q63 20 87 12Q74 28 80 45Q87 64 69 81L63 95Q52 88 43 94L32 82Q12 75 20 52Q26 34 14 13Z M27 31Q25 43 31 47Q37 38 34 29Z M65 27Q60 37 67 46Q76 36 65 27Z',
  ),
  body('M43 21Q60 16 71 34Q82 55 66 76Q57 86 46 83Q28 77 27 57Q25 32 43 21Z'),
  fine('M40 26Q28 42 33 60Q35 73 47 78M61 25Q77 43 69 64Q66 75 58 78'),
];
export const tornCocoon = [
  ...cocoonBase,
  dark('M43 31Q57 26 63 39L59 46L66 50L60 59L63 64L54 75L46 70L39 74L35 62L39 54L34 46L41 43Z'),
  body('M43 28Q35 39 38 47L46 43L42 52L48 57L41 63L45 77Q30 67 32 49Q31 34 43 28Z'),
  body('M58 29Q74 44 65 65L56 78L57 65L52 59L59 53L54 45L61 43Z'),
  fine('M37 38l6-3M35 47l5 2M35 56l6 3M39 66l4 1M64 36l-5 3M67 46l-6 2M64 58l-5 3'),
  body('M21 31Q33 40 34 56Q38 75 58 86Q36 81 29 65Q26 45 21 31Z'),
  fine('M28 45l5-1M30 52l5-1M32 60l5-2M35 68l5-3M40 74l4-3'),
  fine('M15 64Q12 79 24 86M72 68Q82 74 79 86M47 88l-1 8'),
];
// Head and shoulders from above: no frontal face or standing-body silhouette.
export const boundCrew = [
  ...place(resinWall, 'scale(1 .62)'),
  membrane(
    'M12 18Q29 23 45 16Q63 24 89 18L79 34Q92 46 82 62L92 79Q77 73 63 87L48 80Q30 87 18 76L8 84Q18 64 10 49L21 34Z M20 36Q15 46 22 51Q29 44 25 35Z M74 34Q68 42 76 50Q84 42 74 34Z',
  ),
  body('M22 38Q29 27 42 33L49 36L58 32Q76 26 82 41L78 56Q66 54 59 49Q50 56 40 50Q30 58 22 54Z'),
  fine('M26 40Q31 32 40 36M61 35Q72 30 77 41M28 46l6-4M69 43l6 4'),
  body('M38 45Q35 32 43 27Q51 23 59 29Q66 35 62 48L60 57Q51 64 42 56Z'),
  fine('M41 39Q40 29 50 29Q59 29 60 38M42 48Q51 56 60 47M44 54Q51 59 57 54'),
  body('M16 33Q27 43 27 54Q30 64 44 68L61 76Q36 73 25 63Q20 52 16 33Z'),
  body('M84 30Q70 46 72 59Q66 72 47 76Q69 80 79 65Q82 49 84 30Z'),
  body('M23 63Q40 59 53 66Q69 69 81 57Q71 75 54 73Q40 65 23 69Z'),
  fine(
    'M23 48l6-1M25 55l6-2M29 61l5-3M72 48l7 1M71 55l7 2M67 64l5 4M41 65l-1 5M49 67l-1 5M57 70v4',
  ),
  fine('M18 75Q30 71 38 80M72 78Q78 85 85 84'),
];
const legs = [
  body('M37 29Q29 19 23 24L22 36L31 43L26 34L27 28Q31 28 37 35Z'),
  body('M35 38Q24 29 19 35L21 48L31 53L25 44L24 39Q29 39 35 44Z'),
  body('M35 47Q25 41 20 48L24 60L33 62L27 55L26 50Q30 50 36 53Z'),
  body('M39 55Q30 53 25 59L28 69L36 70L31 64L32 60L41 61Z'),
  fine('M25 25l4 3M23 36l4 3M24 48l4 2M29 59l4 2M25 31l3-1M23 43l3-1M25 55l3-1'),
];
export const deadHugger = [
  body(
    'M43 60Q42 81 58 87Q77 96 88 79Q98 61 84 50Q77 47 77 53Q83 48 88 60Q94 75 81 83Q67 91 54 80Q48 73 49 60Z',
  ),
  fine(
    'M47 70l5-2M49 77l5-3M55 84l3-5M63 88l1-5M72 89l-1-5M80 86l-3-4M87 79l-4-2M90 71l-4-1M89 62l-4 1',
  ),
  ...legs,
  ...place(legs, 'translate(91 0) scale(-1 1)'),
  body('M43 21Q48 18 52 24L55 30Q62 34 59 46L56 58Q53 68 46 68Q38 66 35 57L32 43Q30 33 38 28Z'),
  body('M43 28Q47 25 51 30Q55 40 51 52L47 59L41 53Q36 40 43 28Z'),
  fine(
    'M38 33l5 3M37 40l5 3M38 48l5 2M40 55l5 2M53 33l5-2M52 41l6-2M51 49l5-1M49 57l5-2M43 61l5 2',
  ),
];
const rib = [
  body('M10 24Q29 10 49 17Q70 10 90 24L89 34Q69 23 50 28Q30 23 11 34Z'),
  fine('M14 25Q30 15 49 22Q70 16 86 25M20 22l-1 7M28 20v7M37 20v6M62 20v6M72 20v7M81 23v6'),
];
export const ribArch = [
  ...place(resinWall, 'translate(0 100) rotate(-90) scale(1 .24)'),
  ...place(resinWall, 'translate(100 0) rotate(90) scale(1 .24)'),
  body('M7 12Q18 20 17 42L20 72L10 89L5 73L8 49Z'),
  body('M93 12Q82 20 83 42L80 72L90 89L95 73L92 49Z'),
  ...rib,
  ...place(rib, 'translate(0 29)'),
  fine('M12 35Q10 46 13 58M88 35Q90 46 87 58M8 64l7 2M85 64l7-2'),
];

