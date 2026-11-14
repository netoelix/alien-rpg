import { rect, line, circle } from './plan-shapes.js';
import { building, fine, heavy, pipe } from './colony-architecture.js';

const piece = (name,w,h,shapes) => building(name,w,h,'agriculture',shapes);
const repeat = (n, fn) => Array.from({length:n},(_,i)=>fn(i)).flat(Infinity);
const panel = (x,y,w,h) => [rect(x,y,w,h,1),rect(x+2,y+2,w-4,h-4,.5)];
// Solid roofs remain opaque; husbandry equipment is supplied as separate pieces.
const roof = (wings=false) => [heavy('M0 0H100V100H0Z'),
  fine('M4 0V100M96 0V100M46 0V100M54 0V100'),
  repeat(5,i=>fine(`M6 ${i*20+10}H44M56 ${i*20+10}H94`)),
  ...(wings ? [rect(0,20,6,60),rect(94,20,6,60),fine('M1 28H5M1 42H5M1 56H5M1 70H5M95 28H99M95 42H99M95 56H99M95 70H99')] : []),
];
const tank = (x,y,r) => [circle(x,y,r),circle(x,y,r-2),circle(x,y,3),fine(`M${x-r+4} ${y}h${r*2-8}`)];
const rails = () => [line('M0 20H100M0 80H100'),repeat(5,i=>rect(i*24,0,4,100))];
const trough = () => [rect(0,0,100,100,8),rect(4,12,92,76,5),fine('M8 22H92M8 78H92'),repeat(6,i=>fine(`M${12+i*15} 32v36`))];

export const colonyLivestock = {
  // Individual standing animals, orthographic dorsal view; head towards y=0.
  colonyLiveCattle:piece('Animal vivo · bovino',1.2,2.6,[
    heavy('M24 40Q16 44 17 50L22 52L29 46ZM76 40Q84 44 83 50L78 52L71 46Z'),
    heavy('M23 70L16 78L19 83L28 78ZM77 70L84 78L81 83L72 78Z'),
    { ...line('M51 80C50 89 64 89 63 95'),strokeWidth:2 },
    heavy('M63 93Q69 94 66 99Q60 99 60 96Z'),
    heavy('M39 26C25 30 19 41 20 54C18 66 21 79 33 84Q50 89 67 84C79 79 82 66 80 54C81 41 75 30 61 26Z'),
    // Irregular coat patches follow the shoulders and haunches, not a grid.
    { ...line('M28 37Q36 32 41 37Q45 42 36 45Q31 49 25 44ZM62 48Q75 45 76 55Q79 65 70 68Q62 66 64 60Q57 54 62 48ZM28 71Q36 65 43 71Q48 78 38 82Q27 82 28 71Z'),fill:'#183c30',strokeWidth:.65 },
    fine('M49 36Q46 53 50 68M53 72Q53 78 50 83M24 52Q23 61 26 66M76 37Q78 42 77 47'),
    heavy('M37 15Q23 10 12 16Q18 23 34 22ZM63 15Q77 10 88 16Q82 23 66 22Z'),
    fine('M19 17L31 19M81 17L69 19'),
    heavy('M37 11Q27 8 28 3Q32 7 41 7ZM63 11Q73 8 72 3Q68 7 59 7Z'),
    heavy('M39 9Q50 5 61 9L66 19Q63 25 59 31Q50 34 41 31Q37 25 34 19Z'),
    heavy('M40 8Q50 5 60 8L61 13Q50 16 39 13Z'),
    fine('M43 10h3M54 10h3M40 19l3 1M60 19l-3 1M46 23Q50 25 54 23'),
  ]),
  colonyLiveHen:piece('Animal vivo · galinha',.4,.65,[
    // Toes only peek out from underneath the standing bird.
    line('M27 59L17 66M17 66L12 65M17 66L15 70M73 59L83 66M83 66L88 65M83 66L85 70'),
    heavy('M37 71L29 92Q35 97 42 93L46 99Q51 100 55 95L63 97L73 88L61 69Z'),
    fine('M43 77L37 90M49 78L49 94M56 77L61 91M61 76L67 87'),
    heavy('M43 25C26 27 17 41 20 56Q21 74 40 81Q50 85 62 79C79 72 83 53 77 40Q71 28 58 25Z'),
    heavy('M33 35Q18 44 25 62Q29 70 40 73Q34 54 40 40Z'),
    heavy('M67 35Q82 44 75 62Q71 70 60 73Q66 54 60 40Z'),
    fine('M28 44Q24 54 34 65M32 43Q29 52 36 59M72 44Q76 54 66 65M68 43Q71 52 64 59M45 48Q50 52 55 48M44 58Q50 63 56 58M44 68Q50 73 56 68'),
    heavy('M42 12L50 1L58 12Z'),
    heavy('M39 12Q50 7 61 12Q68 20 59 32Q50 38 41 32Q32 20 39 12Z'),
    fine('M39 20l3 1M61 20l-3 1M42 29Q50 34 58 29'),
    heavy('M48 11Q43 8 47 6Q51 4 53 8Q58 8 55 13Q59 16 54 19Q58 23 52 25L48 23Z'),
  ]),
  colonyCattleBarn:piece('Pecuária · galpão prolongável',12,16,roof()),
  colonyPoultryBarn:piece('Avicultura · aviário prolongável',12,16,[roof(true),fine('M12 0V100M88 0V100')]),
  colonyLivestockEnd:piece('Criação · cabeceira com acesso de 4 m',12,4,[
    heavy('M0 0H100V38L75 100H25L0 38Z'),fine('M5 0V35L28 92H72L95 35V0M8 25H92'),
    rect(33.333,65,33.334,35),fine('M35 74H65M35 86H65M50 66V96'),
  ]),
  colonyCorralRail:piece('Curral · cerca reta',4,.25,rails()),
  colonyCorralCorner:piece('Curral · canto de cerca',2,2,[line('M5 100V5H100M15 100V15H100'),rect(0,0,20,20),rect(0,90,20,10),rect(90,0,10,20)]),
  colonyCorralGate:piece('Curral · portão de duas folhas',4,.25,[rect(0,0,5,100),rect(95,0,5,100),rect(5,20,44,60),rect(51,20,44,60),fine('M7 25L47 75M53 75L93 25M47 40H53')]),
  colonyCattleStalls:piece('Gado · baias abertas',12,8,[
    line('M0 0H100M0 100H100M0 0V100M100 0V100'),
    repeat(4,i=>[line(`M${i*25} 0v35M${i*25} 100V65`),rect(i*25+2,3,21,8),rect(i*25+2,89,21,8),fine(`M${i*25+3} 32h18M${i*25+3} 68h18`)]),
    fine('M0 43H100M0 57H100'),
  ]),
  colonyCattleFeed:piece('Gado · cocho de ração',4,1,trough()),
  colonyCattleWater:piece('Gado · bebedouro com boia',3,1,[rect(0,0,100,100,10),rect(5,12,75,76,8),rect(84,12,12,76,2),fine('M12 38Q27 28 42 38T72 38M12 62Q27 52 42 62T72 62M86 35h8')]),
  colonyCattleRace:piece('Manejo · corredor prolongável',2,8,[line('M8 0V100M92 0V100'),repeat(5,i=>[rect(0,i*24,16,4),rect(84,i*24,16,4)]),fine('M20 0V100M80 0V100')]),
  colonyCattleCrush:piece('Manejo · contenção veterinária',2,4,[panel(0,0,100,100),line('M20 0V100M80 0V100'),rect(4,20,12,60),rect(84,20,12,60),fine('M22 15H78M22 85H78M25 30L40 45V65M75 30L60 45V65'),rect(40,75,20,10)]),
  colonyCattleRamp:piece('Manejo · rampa de embarque',4,8,[heavy('M0 0H100V100H0Z'),line('M7 0V100M93 0V100'),repeat(10,i=>fine(`M12 ${5+i*10}H88`)),fine('M0 0L7 15M100 0L93 15')]),
  colonyMilkingUnit:piece('Ordenha · módulo aberto',8,8,[
    panel(0,0,100,100),pipe('M50 0V100'),
    repeat(3,i=>[line(`M7 ${8+i*30}l28 15v12M93 ${8+i*30}L65 ${23+i*30}v12`),rect(39,12+i*30,8,10,1),rect(53,12+i*30,8,10,1),fine(`M42 ${22+i*30}q-15 8-18 0M58 ${22+i*30}q15 8 18 0`)]),
  ]),
  colonyMilkTank:piece('Ordenha · tanque refrigerado',4,4,[panel(0,0,100,100),tank(50,43,34),rect(25,82,50,14,1),fine('M30 86H70M30 91H70'),pipe('M50 77V82')]),
  colonyPoultryNests:piece('Aves · bateria de ninhos',4,2,[panel(0,0,100,100),
    repeat(4,i=>[rect(4+i*24,8,20,56,2),fine(`M${6+i*24} 15q8-6 16 0M${6+i*24} 52q8 6 16 0`),{tag:'ellipse',cx:14+i*24,cy:36,rx:3,ry:8}]),
    line('M0 76H100M0 92H100'),repeat(8,i=>fine(`M${6+i*12} 76v16`)),
  ]),
  colonyPoultryMesh:piece('Aves · cercado telado prolongável',12,8,[
    line('M0 0V100M100 0V100'),repeat(11,i=>fine(`M${i*10} 0V100`)),repeat(9,i=>fine(`M0 ${i*12.5}H100`)),
    repeat(5,i=>[rect(0,i*24,2,4),rect(98,i*24,2,4)]),
  ]),
  colonyPoultryFeed:piece('Aves · linha de comedouros',6,1,[pipe('M0 50H100'),repeat(5,i=>[
    {tag:'ellipse',cx:10+i*20,cy:50,rx:6.5,ry:39},
    {tag:'ellipse',cx:10+i*20,cy:50,rx:4.5,ry:27},fine(`M${10+i*20} 24v52`),
  ])]),
  colonyPoultryDrink:piece('Aves · linha de bebedouros',6,.5,[pipe('M0 50H100'),repeat(8,i=>[rect(3+i*12.5,35,4,30,1),fine(`M${5+i*12.5} 65v25h3`)])]),
  colonyPoultryIncubator:piece('Avicultura · incubação e pintinhos',12,12,[
    heavy('M8 0H92L100 8V92L92 100H8L0 92V8Z'),panel(6,6,88,72),
    fine('M10 15H90M10 68H90M35 10V74M65 10V74'),rect(33.333,80,33.334,20),fine('M36 86H64M36 95H64'),
  ]),
  colonyPoultryEggStore:piece('Avicultura · coleta de ovos',12,8,[roof(),rect(33.333,75,33.334,25),fine('M35 82H65M35 93H65'),rect(0,30,8,40),rect(92,30,8,40)]),
  colonyFeedSilo:piece('Criação · silo dosador de ração',6,6,[tank(50,43,40),pipe('M50 83V100'),rect(39,85,22,10),fine('M19 14L81 72M19 72L81 14')]),
  colonyFeedMixer:piece('Criação · central de alimentação',8,8,[panel(0,0,100,100),tank(28,30,22),tank(72,30,22),pipe('M28 52V62H72V52M50 62V100'),panel(10,70,25,24),panel(65,70,25,24),fine('M15 77H30M15 85H30M70 77H85M70 85H85')]),
  colonyFarmDigester:piece('Criação · biodigestor de resíduos',12,12,[
    heavy('M12 0H88L100 12V88L88 100H12L0 88V12Z'),tank(50,44,34),
    pipe('M0 44H16M84 44H100M50 78V100'),rect(8,80,26,14,2),rect(66,80,26,14,2),fine('M13 85H29M71 85H87'),
  ]),
};



