import { rect, line, circle } from './plan-shapes.js';
import { building, fine, heavy } from './colony-architecture.js';
const piece=(name,w,h,shapes)=>building(name,w,h,'mining-production',shapes);
const bolts=(x)=>[18,42,66,85].map(y=>circle(x,y,1.2));
const frame=()=>[heavy('M16 100V12H84V100H75V22H25V100Z'),rect(17,18,7,72),rect(76,18,7,72),bolts(20.5),bolts(79.5),fine('M26 17H74M26 20H74')];
const ribs=()=>[32,48,64,80].map(y=>line(`M25 ${y}H75`));
export const mineEntrances={
  mineRockMouth:piece('Mina · boca escavada na rocha',10,8,[
    heavy('M3 100L8 77L2 51L10 22L31 4L66 7L92 24L98 57L89 80L96 100H72L77 71L70 40L57 27L40 29L27 46L25 76L29 100Z'),
    line('M10 22L23 35L27 46M31 4L40 29M66 7L57 27M92 24L70 40M98 57L77 71M8 77L25 76M89 80L77 71'),
    fine('M13 47L12 65M18 26L25 20M69 18L78 23M86 43L88 55M13 88L16 96M84 88L87 96'),
    line('M30 69L32 49L43 35L56 34L65 44L70 68'),
  ]),
  mineIndustrialPortal:piece('Mina · portal reforçado aberto',10,8,[
    heavy('M4 100V28L14 8H86L96 28V100H84V24H16V100Z'),
    frame(),ribs(),rect(5,36,9,40),rect(86,36,9,40),
    fine('M7 42H12M7 50H12M7 58H12M7 66H12M88 42H93M88 50H93M88 58H93M88 66H93'),
    fine('M29 89L34 94M40 89L45 94M55 89L60 94M66 89L71 94'),
  ]),
  mineRailPortal:piece('Mina · entrada ferroviária',8,8,[
    frame(),ribs(),line('M38 24V100M42 24V100M58 24V100M62 24V100'),
    ...[35,47,59,71,83,95].map(y=>fine(`M34 ${y}H66`)),
    rect(4,70,9,22,1),fine('M7 75h3M7 81h3'),
  ]),
  mineGateLeaf:piece('Mina · portão blindado independente',6,1,[
    heavy('M0 0H100V100H0Z'),rect(3,15,94,70),line('M50 15V85'),
    ...[10,24,38,60,74,88].map(x=>fine(`M${x} 24v52`)),rect(46,35,8,30),
  ]),
  mineOpenShaft:piece('Mina · poço vertical com patamar',8,8,[
    heavy('M15 3H85L97 15V85L85 97H15L3 85V15Z'),
    { ...rect(20,20,60,60),fill:'#04100c',strokeWidth:1.2 },
    line('M12 18V82L18 88H82L88 82V18L82 12H18Z'),
    rect(38,3,24,17),rect(44,18,12,43),
    ...[24,31,38,45,52,59].map(y=>fine(`M45 ${y}H55`)),
    fine('M25 85v8M37 85v8M63 85v8M75 85v8M7 27h9M7 42h9M7 57h9M7 72h9'),
  ]),
  mineHoistHead:piece('Mina · cabeceira de içamento',10,10,[
    heavy('M8 8H92V92H8Z'),{...rect(24,24,52,52),fill:'#04100c'},
    rect(10,10,12,80),rect(78,10,12,80),rect(10,10,80,9),rect(10,81,80,9),
    line('M12 22L20 78M20 22L12 78M80 22L88 78M88 22L80 78'),
    rect(30,39,40,22,2),rect(37,39,26,22),line('M44 24V76M56 24V76'),
    ...[41,46,51,56].map(y=>fine(`M38 ${y}H62`)),
    ...[[15,15],[85,15],[15,85],[85,85]].map(([x,y])=>circle(x,y,2)),
  ]),
  mineIncline:piece('Mina · acesso em rampa',8,16,[
    heavy('M2 100L5 19L16 3H84L95 19L98 100H82L79 27H21L18 100Z'),
    line('M9 100L12 24L20 12H80L88 24L91 100M21 27H79'),
    ...Array.from({length:10},(_,i)=>fine(`M${21-i*.25} ${31+i*7}H${79+i*.25}`)),
    fine('M5 36L12 42M4 55L11 61M3 74L10 80M95 36L88 42M96 55L89 61M97 74L90 80'),
  ]),
  mineSupportSet:piece('Mina · escoramento de galeria',6,1,[
    rect(0,0,12,100),rect(88,0,12,100),rect(12,25,76,50),
    line('M14 35H86M14 65H86'),circle(6,25,2),circle(6,75,2),circle(94,25,2),circle(94,75,2),
  ]),
};

