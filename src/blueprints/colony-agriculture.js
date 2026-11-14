import { rect, line, circle } from './plan-shapes.js';
import { building, fine, heavy, pipe } from './colony-architecture.js';

const farm = (name, w, h, shapes) => building(name, w, h, 'agriculture', shapes);
const leaf = (x, y) => [
  { ...line(`M${x} ${y+2}q-5-1-4-5q4-1 4 4q0-5 4-4q1 4-4 5v2`), strokeWidth: .5 },
];
const beds = (rows = 5) => [12, 62].flatMap(x => [
  rect(x, 5, 26, 90, 1), fine(`M${x+3} 7v86M${x+23} 7v86`),
  ...Array.from({length:rows}, (_,i) => [leaf(x+9, 14+i*72/(rows-1)), leaf(x+18, 18+i*72/(rows-1))]).flat(2),
]);
const glazing = () => [
  ...[0,25,50,75,100].map(y => ({...line(`M5 ${y}H95`),strokeWidth:1})),
  fine('M44 0v100M56 0v100M7 0v100M93 0v100'),
  ...[12,37,62,87].map(y => fine(`M18 ${y+5}l7-7M74 ${y+8}l8-8`)),
];
// Open end faces at y=0/100: adjacent 12 m bays share a structural frame.
const shell = () => [heavy('M0 0H5V100H0ZM95 0H100V100H95Z'), ...pipe('M9 0V100M91 0V100')];
const corridor = (outline, seams) => [heavy(outline), fine(seams)];
const reservoir = (x,y,r) => [circle(x,y,r),circle(x,y,r-2),circle(x,y,3),fine(`M${x-r+4} ${y}h${2*r-8}M${x} ${y-r+4}v${2*r-8}`)];

export const colonyAgriculture = {
  colonyGrowBay: farm('Estufa modular · cultivo',12,16,[shell(),beds(),glazing()]),
  colonyNurseryBay: farm('Estufa modular · viveiro',12,8,[shell(),
    ...[12,62].flatMap(x => [rect(x,8,26,84,1), ...[17,37,57,77].flatMap(y => [rect(x+3,y,20,12),...Array.from({length:4},(_,i)=>circle(x+6+i*4.5,y+6,1.3))])]),glazing()]),
  colonyGrowEnd: farm('Estufa modular · cabeceira',12,4,[
    heavy('M0 100V36L12 0H88L100 36V100H95V38L86 7H14L5 38V100Z'),
    fine('M12 36H88M15 7L20 36M85 7L80 36M33 7V95M67 7V95'),
    rect(12,45,21,40,1),rect(67,45,21,40,1),fine('M16 54h13M16 65h13M71 54h13M71 65h13'),
  ]),
  colonyGrowAdapter: farm('Estufa modular · acesso de 4 m',12,4,[
    heavy('M0 0H5V40L33.333 72V100H66.667V72L95 40V0H100V44L70 80V100H30V80L0 44Z'),
    fine('M5 6H95M35 78H65M35 88H65M10 18H90M20 38H80'),
  ]),
  colonyFarmPassage: farm('Galeria agrícola · reta',4,8,corridor('M0 0H100V100H0Z','M6 0V100M94 0V100M8 25H92M8 50H92M8 75H92')),
  colonyFarmElbow: farm('Galeria agrícola · curva L',8,8,corridor('M25 0H75V25H100V75H60L25 40Z','M30 0V38L62 70H100M70 0V30H100M30 15H70M80 30V70')),
  colonyFarmTee: farm('Galeria agrícola · junção T',8,8,corridor('M25 0H75V25H100V75H0V25H25Z','M30 0V30H0M70 0V30H100M0 70H100M30 15H70M15 30V70M85 30V70')),
  colonyFarmCross: farm('Galeria agrícola · cruzamento',8,8,corridor('M25 0H75V25H100V75H75V100H25V75H0V25H25Z','M30 0V30H0M70 0V30H100M0 70H30V100M100 70H70V100M30 15H70M30 85H70')),
  colonyFarmAirlock: farm('Agricultura · eclusa sanitária',4,6,[heavy('M0 0H100V100H0Z'),rect(8,7,84,86,2),
    ...[10,75].flatMap(y=>[rect(12,y,76,14),fine(`M50 ${y}v14M17 ${y+5}h25M58 ${y+9}h25`)]),
    rect(14,35,16,28,1),rect(70,35,16,28,1),fine('M35 43H65M35 49H65M35 55H65')]),
  colonyFarmNutrients: farm('Agricultura · central de nutrientes',12,12,[
    heavy('M10 0H90L100 10V90L90 100H10L0 90V10Z'),
    pipe('M24 34V62H76V34M50 62V100'),reservoir(25,28,18),reservoir(75,28,18),
    rect(9,69,26,23,1),rect(65,69,26,23,1),fine('M13 74H31M13 80H31M13 86H31M69 74H87M69 80H87M69 86H87'),
    rect(42,55,16,14,1),circle(50,62,4),
  ]),
  colonyFarmCultureDrum: farm('Agricultura · biorreator circular',16,16,[
    rect(37.5,78,25,22),circle(50,45,43),circle(50,45,39),circle(50,45,12),
    ...Array.from({length:8},(_,i)=>({...fine('M50 8V29M45 9V27M55 9V27'),transform:`rotate(${i*45} 50 45)`})),
    circle(50,45,7),fine('M44 90H56M44 95H56'),
  ]),
  colonyFarmPacking: farm('Agricultura · triagem e colheita',16,12,[
    heavy('M8 0H92L100 12V88L92 100H8L0 88V12Z'),
    rect(6,8,88,76,1),fine('M10 14H90M10 78H90M15 18V74M85 18V74'),
    rect(37.5,84,25,16),fine('M40 90H60M40 96H60'),
    rect(0,30,6,36),rect(94,30,6,36),fine('M1 36H5M1 43H5M1 50H5M1 57H5M95 36H99M95 43H99M95 50H99M95 57H99'),
  ]),
};


