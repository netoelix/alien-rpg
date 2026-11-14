import { tornCocoon, boundCrew, deadHugger, ribArch } from './hive-creatures.js';
import { resinWall, resinPatch, resinClosedEgg, resinOpenEgg } from './hive-resin.js';
import { line } from './plan-shapes.js';

const infestation = (name, w, h, shapes) => ({ name, w, h, category: 'infestation', shapes });
const place = (shapes, transform) =>
  shapes.map((s) => ({ ...s, transform: transform + ' ' + (s.transform || '') }));

const closedEgg = resinClosedEgg;
const openEgg = resinOpenEgg;

export const hiveAssets = {
  wallResinWeb: infestation('Resina aderida à parede', 2.6, 1, resinWall),
  wallResinCorner: infestation('Resina de canto', 1.6, 1.6, [
    ...place(resinWall, 'scale(1 .65)'),
    ...place(resinWall, 'translate(0 100) rotate(-90) scale(1 .65)'),
  ]),
  hiveResinPatch: infestation('Resina no piso · membrana vazada', 1.8, 1.8, resinPatch),
  closedHiveEgg: infestation('Ovo de facehugger fechado', 0.64, 0.72, closedEgg),
  openHiveEgg: infestation('Ovo de facehugger aberto', 0.87, 0.9, openEgg),
  ovomorphClutch: infestation('Ninho de ovos · eclosão', 2, 1.6, [
    ...place(resinPatch, 'scale(1 1)'),
    line('M8 30Q26 56 48 60T88 87M27 12Q42 28 67 28M13 85Q29 69 45 74'),
    ...place(closedEgg, 'translate(1 10) scale(.45 .5)'),
    ...place(closedEgg, 'translate(48 2) scale(.36 .4)'),
    ...place(closedEgg, 'translate(9 58) scale(.32 .37)'),
    ...place(openEgg, 'translate(43 41) scale(.55 .56)'),
  ]),
  splitCocoon: infestation('Casulo rompido', 1.05, 2, tornCocoon),
  spentFacehugger: infestation('Facehugger morto', 0.95, 0.8, deadHugger),
  boundCrewCocoon: infestation('Tripulante preso à parede', 1.35, 2.05, boundCrew),
  hiveRibSpan: infestation('Arco de costelas alienígenas', 3.7, 1.15, ribArch),
};

