import { activeFloor, floorList } from './floor-store.js';
import { furniture } from './furniture.js';
import { doorPosition, wallSegments, uid, moveElement } from './model.js';
import { moduleBounds, placeModuleGrid } from './modules.js';
import { selectionBounds } from './selection.js';

// Native geometry: no bitmap or bespoke rendering needed for saved projects.
function template(key, name, points, ports, fill) {
  const root = { id: key, kind: 'polygon', name, shipModule: key, shipOwner: key,
    wallLining: ['corridor','junction','elbow','crossroads','servicePassage','cargoPassage'].includes(key)?'technical':['corporateArchive','recorderRoom','evacHub','evaLock','laundry','gym','galley','vestibule','transfer','emergency','observation','isolation','triage','morgue','autopsy','bioContainment','bridge','medical','sanitary','laboratory','security','custodyPost','holdingCell','interrogation','decon'].includes(key)?'panels':['lifeboat','mess','mess12','quarters','quarters5','cabin','captainCabin','lounge'].includes(key)?'padded':['cryo','cryo12','lifeSupport'].includes(key)?'ducts':['ai','communications'].includes(key)?'servers':['eva13','rescueStore','eva','escape','engineering','workshop','cargo','cargoLift'].includes(key)?'technical':'none',
    groupId: key, points: points.map(([x,y])=>({x,y})),
    floorFinish: {type: ['galley','mess','mess12','laundry'].includes(key)?'tiles':'plates', size:1, opacity:.12} };
  const elements=[root];
  const add=e=>{const id=`${key}-${elements.length}`;elements.push({...e,id,shipOwner:key,groupId:key});return id;};
  const asset=(type,x,y,rotation=0)=>add({kind:'asset',asset:type,x,y,w:furniture[type].w,h:furniture[type].h,rotation});
  ports.forEach(([segment,label])=>add({kind:'door',wallId:key,segment,t:.5,width:2,openingType:'airlock',shipPort:label}));
  fill?.(asset,add);
  return {type:'alien-blueprint-module',version:1,name,selectedId:key,elements};
}
const room=[[1,0],[11,0],[12,1],[12,9],[11,10],[1,10],[0,9],[0,1]];
// A common 8 m frame keeps the service aisles and docking points aligned.
function machineryBay(key, title, lining, sides, label, fit) {
  const names = ['Proa', 'Boreste', 'Popa', 'Bombordo'];
  const bay = template(key, title, [[0,0],[8,0],[8,8],[0,8]],
    sides.map(side=>[side,names[side]]), (asset, add)=>{
      const station=(x,y)=>{
        asset('shipFixedDesk',x,y);
        add({kind:'asset',asset:'deskTerminal',x:x+.5,y:y+.1,w:.6,h:.45,rotation:0,stackOrder:3});
        asset('operatorSeat',x+.475,y+1,180);
      };
      fit(asset,station,add);
      add({kind:'label',text:label[0],x:label[1],y:label[2],size:.27,align:'middle'});
    });
  bay.elements[0].wallLining=lining;
  // Offset the shared hatch to clear the starboard tow machinery.
  if(key==='towBay')bay.elements.find(e=>e.segment===2).t=.8125;
  if(key==='reserves')bay.elements.find(e=>e.segment===0).t=.1875;
  return bay;
}

// Lateral vehicle gates share a centreline 9 m from the forward wall.
function vehicleBay(key, name, width, gates, fit) {
  const bay = template(key, name, [[0,0],[width,0],[width,14],[0,14]],
    [[2,'Tripulação']], (a,add)=>{
      for(const [segment,shipPort] of gates) {
        const t = segment===3 ? 5/14 : segment===1 ? 9/14 : .5;
        add({kind:'door',wallId:key,segment,t,width:5,openingType:'airlock',shipPort});
      }
      const mark=(asset,x,y,w,h)=>add({kind:'asset',asset,x,y,w,h,rotation:0});
      fit(a,add,mark);
    });
  bay.elements[0].wallLining='technical';
  return bay;
}

const vehicleBays = [
  vehicleBay('vehicleHangar','Hangar de veículos · jipe e empilhadeira',12,[[1,'Doca']],(a,add,mark)=>{
    for(const x of [1,5])mark('loadingZone',x,.7,3.4,5.45);
    a('utilityRover',1.6,1.1);
    a('heavyForklift',5.9,1.45);
    for(const y of [.85,3.4])a('shipChargePost',9.7,y);
    a('serviceBench',.85,12.4);
    a('shipToolCart',3.1,12.45);
    a('securityMonitor',9.3,12.4,180);
    add({kind:'label',text:'HANGAR',x:6,y:9,size:.38,align:'middle'});
  }),
  vehicleBay('vehicleDock','Doca de acoplamento · eclusa de veículos',10,
    [[3,'Hangar'],[1,'Oficina'],[0,'Acoplamento externo']],(a,add,mark)=>{
      const wall=add({kind:'partition',points:[{x:0,y:5.8},{x:10,y:5.8}],
        walls:[{segment:0,start:0,end:1,type:'structural'}]});
      add({kind:'door',wallId:wall,segment:0,t:.5,width:5,openingType:'airlock'});
      for(const x of [.6,7.75])a('shipDockClamp',x,1.15);
      mark('hazardStripe',2.5,.65,5,.3);
      mark('hazardStripe',2.5,4.85,5,.3);
      a('floorArrow',4.675,2.15);
      a('securityMonitor',.8,12.5,180);
      a('bulkheadAccessReader',6.45,13.3,180);
      a('wallLocker',8,12.65);
      add({kind:'label',text:'DOCA',x:5,y:9,size:.38,align:'middle'});
    }),
  vehicleBay('auxiliaryWorkshop','Manutenção de veículos auxiliares · elevador',10,[[3,'Doca']],(a,add,mark)=>{
    a('vehicleLift',3.25,.85);
    a('shipToolCart',1.35,3.65);
    a('inspectionBench',.7,.75);
    a('serviceBench',7.3,.75);
    a('shipChargePost',7.85,3.65);
    mark('hazardStripe',3.25,6,3.5,.3);
    a('shipFixedDesk',.85,11.65);
    add({kind:'asset',asset:'deskTerminal',x:1.35,y:11.75,w:.6,h:.45,rotation:0,stackOrder:3});
    a('operatorSeat',1.325,12.65,180);
    a('wallLocker',7.95,12.7);
    add({kind:'label',text:'MANUTENÇÃO',x:5,y:9,size:.38,align:'middle'});
  }),
];

const industrialBays = [
  machineryBay('incinerator','Incinerador · forno e coleta de cinzas','ducts',[1,2],['INCINERADOR',4,4.15],(a,station)=>{
    a('shipFurnace',.75,.6);
    a('shipHeatExchanger',4.85,.75);
    a('ashCassette',.8,3.55);
    a('pumpUnit',.8,6.45);
    station(5.55,5.55);
  }),
  machineryBay('wasteProcessing','Processamento de resíduos · triagem','technical',[3,1,2],['TRIAGEM DE RESÍDUOS',4,4.15],(a,station)=>{
    a('wasteSorter',.75,.7);
    a('verticalTank',5.85,.8);
    a('wasteBins',.7,6.25);
    station(5.55,5.55);
  }),
  machineryBay('industrialRecycling','Reciclagem industrial · prensa de sucata','technical',[3,2],['RECICLAGEM',4,4.15],a=>{
    a('inspectionBench',.7,.7);
    a('scrapBaler',3.55,.65);
    a('serviceBench',.7,6.45);
    for(const x of [5.05,6.3])a('scrapBundle',x,6);
  }),
  machineryBay('reactorBay','Reator · contenção e refrigeração','ducts',[1],['REATOR',4,6.25],a=>{
    a('reactor',2.2,2.2);
    for(const x of [.75,5.65]){a('pumpUnit',x,.68);a('pumpUnit',x,6.52,180);}
    a('verticalTank',.65,3.35);
  }),
  machineryBay('driveControl','Controle de propulsão e energia · 2 postos','panels',[3,1,2],['PROPULSÃO',4,4.1],(a,station)=>{
    for(const x of [1,5.4])station(x,1.05);
    a('securityMonitor',3.1,.65);
    a('damageControlBoard',.75,6.35);
    a('batterySled',5.4,6.2);
  }),
  machineryBay('engineBay','Casa de máquinas · propulsão dupla','technical',[3],['MOTORES',4,4.95],a=>{
    for(const x of [2.5,5.3])a('engine',x,.7);
    for(const x of [.7,4.1])a('propulsionCoupling',x,5.6);
    a('pumpUnit',.7,.7);
  }),
  machineryBay('switchgear','Distribuição elétrica · energia de emergência','technical',[1,2,3],['DISTRIBUIÇÃO',4,4.2],a=>{
    for(const x of [.7,2.4,4.2,5.9])a('powerUnit',x,.55);
    for(const x of [.7,5.4])a('batterySled',x,6.15);
  }),
  machineryBay('recoveryOps','Controle de recuperação externa · 2 postos','panels',[0,1,2,3],['RECUPERAÇÃO',4,4.15],(a,station)=>{
    for(const x of [.85,5.55])station(x,.92);
    a('damageControlBoard',.72,6.4);
    a('securityMonitor',5.48,6.52);
  }),
  machineryBay('towBay','Reboque · duas bases e tensionadores','technical',[3,2],['REBOQUE',4,4.15],a=>{
    for(const y of [.75,4.85]){
      a('shipTowBase',4.95,y);
      a('shipTensioner',2.45,y+.5);
    }
    a('wallLocker',.7,.7);
    a('reinforcedFloorHatch',.75,1.55);
  }),
  machineryBay('hullService','Manutenção inferior do casco · 2 escotilhas','technical',[0,1],['CASCO',4,4.15],a=>{
    a('serviceBench',.7,.7);
    a('inspectionBench',5.3,.7);
    for(const x of [1,5.8])a('reinforcedFloorHatch',x,5.6);
    a('airCompressor',.72,2.65);
    a('wallLocker',3.4,6.75);
  }),
  machineryBay('salvageIntake','Recepção de carga · talha e inspeção','panels',[0,1,2,3],['RECEPÇÃO',4,4.15],(a,station,add)=>{
    add({kind:'asset',asset:'mobileGantryHoist',x:.65,y:5.5,w:2.15,h:1.6,rotation:0});
    a('inspectionBench',.7,.75);
    station(5.55,.75);
    a('cargoPallet',5.6,5.9);
  }),
  machineryBay('reserves','Reservas · água, cilindros e consumíveis','ducts',[0,3],['RESERVAS',4,4.15],a=>{
    for(const x of [3.15,5.95])a('horizontalTank',x,.65);
    for(const y of [4.8,6.12])a('gasBottleNest',5.7,y);
    for(const y of [5.1,6.6])a('storageShelf',.75,y);
    a('cargoPallet',3.35,6);
  }),
];

const rescueModules = [
  template('eva13','Preparação EVA · 11 trajes e 2 reservas',[[0,0],[12,0],[12,8],[0,8]],[[3,'Tripulação'],[1,'Câmara EVA'],[2,'Salvamento']],(a,add)=>{
    for(let i=0;i<7;i++)a('shipSuitRack',.8+i*1.15,.65);
    a('shipEvaStation',9.35,.75);
    for(const x of [.8,1.95,3.1,7.85,9,10.15])a('shipSuitRack',x,5.85,180);
    for(const x of [1.5,8.7])a('crewBench',x,4.95,180);
    a('wallLocker',9.75,2.25);
    for(const [text,x,y] of [['RECARGA',10.35,3.2],['TRAJES EVA',6,4.1],['RESERVA',10.1,4.65]])
      add({kind:'label',text,x,y,size:.26,align:'middle'});
  }),
  template('evaLock','Câmara EVA · acesso exterior',[[0,0],[4.5,0],[5, .5],[5,4.5],[4.5,5],[0,5]],[[5,'Interior']],(a,add)=>{
    add({kind:'door',wallId:'evaLock',segment:2,t:.5,width:2,openingType:'airlock'});
    a('damageControlBoard',1.55,.55);
    a('crewBench',1.6,3.85,180);
    add({kind:'label',text:'EVA  →',x:2.5,y:2.6,size:.3,align:'middle'});
  }),
  template('rescueStore','Depósito de salvamento · macas e ferramentas',[[0,0],[8,0],[8,6],[0,6]],[[0,'Preparação EVA'],[2,'Carga']],(a,add)=>{
    a('inspectionBench',.65,.65);a('securityLocker',5.8,.65);
    for(const x of [.65,5.35])a('storageShelf',x,4.75);
    for(const x of [5.35,6.4])a('shipEvacLitter',x,1.9);
    a('reinforcedCrate',.7,2.15);a('freightParcelRack',1.98,2.35);
    add({kind:'label',text:'SALVAMENTO',x:4,y:4.35,size:.26,align:'middle'});
  }),
  template('evacHub','Posto de evacuação · 2 interfaces E05',[[0,0],[13,0],[13,8],[0,8]],[[1,'Circulação'],[2,'Núcleo vertical']],(a,add)=>{
    for(const [i,x] of [3,10].entries()){
      add({kind:'door',wallId:'evacHub',segment:0,t:x/13,width:2,openingType:'airlock',shipPort:'E05 '+(i+1)});
      a('shipDockRing',x-1.5,.55);
      add({kind:'label',text:'E05 · 0'+(i+1),x,y:2.65,size:.27,align:'middle'});
    }
    a('damageControlBoard',5.55,.65);
    for(const x of [.75,2.65,8.55,10.45])a('crewBench',x,6.75,180);
    a('shipEvacLitter',.65,3.85);
    add({kind:'label',text:'PONTO DE REUNIÃO',x:6.5,y:4.5,size:.32,align:'middle'});
  }),
  template('lifeboat','Cápsula coletiva E05 · 6 assentos e 2 macas',[[1.2,0],[4.8,0],[6,1.5],[6,7.4],[5.4,8],[.6,8],[0,7.4],[0,1.5]],[[4,'Acoplagem']],(a,add)=>{
    add({kind:'door',wallId:'lifeboat',segment:0,t:.5,width:2,openingType:'fortifiedWindow'});
    a('shipFixedDesk',2.2,.7);
    add({kind:'asset',asset:'deskTerminal',x:2.7,y:.85,w:.6,h:.45,rotation:0,stackOrder:3});
    for(const x of [1.02,2.675,4.33])for(const y of [1.75,2.95])a('operatorSeat',x,y,180);
    for(const x of [.85,4.32])a('shipEvacLitter',x,4.45);
    add({kind:'label',text:'E05',x:3,y:5.72,size:.34,align:'middle'});
  }),
];

export const shipTemplates=[
  template('bridge','Ponte integrada · 10 postos',[[1,0],[9,0],[10,1],[10,8],[9,9],[1,9],[0,8],[0,1]],[[4,'Acesso de popa']],(a,add)=>{
    const fitted=(asset,x,y,w,h)=>add({kind:'asset',asset,x,y,w,h,rotation:0});
    // Transverse fixed desks: access behind each station, longitudinal aisles clear.
    fitted('shipSpine',4.85,1.7,.3,3.5);
    for(const y of [1.7,4]) {
      for(const x of [3.5,5.15]) {
        fitted('shipFixedDesk',x,y,1.35,.8);
        a('operatorSeat',x+.35,y+.95,180);
      }
    }
    for(const y of [1.7,4,6.3]) for(const x of [.5,7.9]) {
      fitted('shipFixedDesk',x,y,1.6,.8);
      a('operatorSeat',x+.45,y+.95,180);
    }
    fitted('briefingTable',3.5,6.3,3,.9);
    add({kind:'door',wallId:'bridge',segment:0,t:.5,width:6,openingType:'window'});
    add({kind:'label',text:'PONTE',x:5,y:.9,size:.3,align:'middle'});
  }),
  template('corridor','Corredor técnico · paredes integradas',[[0,0],[3,0],[3,6],[0,6]],[[0,'Proa'],[2,'Popa']]),
  template('mess','Refeitório integrado · 8 lugares',[[.8,0],[7.2,0],[8,.8],[8,7.2],[7.2,8],[.8,8],[0,7.2],[0,.8]],[[2,'Boreste'],[6,'Bombordo']],(a,add)=>{
    const fitted=(asset,x,y,w,h)=>add({kind:'asset',asset,x,y,w,h,rotation:0});
    // Continuous galley frontage; a single fixed table with eight inward-facing seats.
    a('galleySink',1,.55);a('galleyHob',2.2,.55);
    fitted('lowCabinet',2.8,.55,2.4,.65);fitted('lowCabinet',5.2,.55,1.8,.65);
    fitted('diningTable',2.2,3.5,3.6,1);
    for(const x of [2.3,3.25,4.2,5.15]) {
      a('operatorSeat',x,2.6,0);a('operatorSeat',x,4.7,180);
    }
    fitted('lowCabinet',1,6.85,2.6,.6);fitted('lowCabinet',4.4,6.85,2.6,.6);
    add({kind:'label',text:'REFEITÓRIO · 8',x:4,y:6.3,size:.28,align:'middle'});
  }),
  template('cryo','Criogenia integrada · 8 cápsulas',[[.8,0],[7.2,0],[8,.8],[8,7.2],[7.2,8],[.8,8],[0,7.2],[0,.8]],[[2,'Boreste'],[6,'Bombordo']],(a,add)=>{
    for(const y of [.55,7.15])add({kind:'asset',asset:'shipServiceRail',x:1,y,w:6,h:.3,rotation:0});
    for(const x of [1.1,2.65,4.2,5.75]) {
      a('cryoPodPlan',x,.85);a('cryoPodPlan',x,4.75,180);
    }
    add({kind:'label',text:'CRIOGENIA · 8',x:4,y:4.1,size:.28,align:'middle'});
  }),
  template('junction','Junção em T · 3 acessos',[[0,0],[9,0],[9,3],[6,3],[6,6],[3,6],[3,3],[0,3]],[[1,'Boreste'],[4,'Popa'],[7,'Bombordo']]),
  template('ai','Sala de IA octogonal · 1 operador',[[1.64,0],[3.96,0],[5.6,1.64],[5.6,3.96],[3.96,5.6],[1.64,5.6],[0,3.96],[0,1.64]],[[4,'Acesso restrito']],(a,add)=>{
    a('shipPlainDesk',2,2);
    add({kind:'asset',asset:'deskTerminal',x:2.5,y:2.08,w:.6,h:.45,rotation:0,stackOrder:3});
    a('operatorSeat',2.475,3.05,180);
    add({kind:'label',text:'IA',x:2.8,y:4.35,size:.25,align:'middle'});
  }),
  template('eva','Preparação EVA · 4 trajes + airlock',[[.6,0],[5.4,0],[6,.6],[6,7.4],[5.4,8],[.6,8],[0,7.4],[0,.6]],[[4,'Interior da nave']],(a,add)=>{
    const wall=add({kind:'partition',points:[{x:0,y:3},{x:6,y:3}],walls:[{segment:0,start:0,end:1,type:'structural'}]});
    add({kind:'door',wallId:wall,segment:0,t:.5,width:2,openingType:'airlock'});
    add({kind:'door',wallId:'eva',segment:0,t:.5,width:2,openingType:'airlock'});
    for(const x of [.55,4.45])for(const y of [3.7,5.6])a('shipSuitRack',x,y);
    a('crewBench',2.1,5.8);a('deskTerminal',4.7,1.4);
    add({kind:'label',text:'AIRLOCK · EXTERIOR',x:3,y:1.7,size:.25,align:'middle'});
    add({kind:'label',text:'PREPARAÇÃO EVA',x:3,y:4.8,size:.25,align:'middle'});
  }),
  template('escape','Escape · 4 cápsulas individuais',[[.7,0],[7.3,0],[8,.7],[8,6.3],[7.3,7],[.7,7],[0,6.3],[0,.7]],[[4,'Embarque']],(a,add)=>{
    add({kind:'asset',asset:'shipServiceRail',x:1,y:.55,w:6,h:.3,rotation:0});
    for(const [i,x] of [1,2.55,4.1,5.65].entries()){
      a('shipEscapePod',x,.85);
      add({kind:'label',text:String(i+1).padStart(2,'0'),x:x+.675,y:4,size:.25,align:'middle'});
    }
    a('shipFixedDesk',.65,5);a('lowCabinet',5.7,5.2);
    add({kind:'label',text:'ESCAPE · 4 PESSOAS',x:4,y:4.7,size:.25,align:'middle'});
  }),
  template('engineering','Engenharia · geração e fluidos',[[.7,0],[7.3,0],[8,.7],[8,8.3],[7.3,9],[.7,9],[0,8.3],[0,.7]],[[2,'Boreste'],[6,'Bombordo']],(a,add)=>{
    // Machinery is grouped in service bays, leaving a clear transverse passage.
    a('powerUnit',2.5,1.1);a('powerUnit',4.2,1.1);
    add({kind:'asset',asset:'shipSpine',x:3.9,y:1.1,w:.3,h:2.4,rotation:0});
    a('horizontalTank',.65,5.5);a('horizontalTank',6.05,5.5);
    a('pumpUnit',2.3,6.7);a('airCompressor',4.2,6.2);
    a('shipFixedDesk',.65,1.1);a('operatorSeat',1.1,2.1,180);
    a('wallLocker',6,.6);
    add({kind:'label',text:'ENGENHARIA',x:4,y:4.6,size:.28,align:'middle'});
  }),
  template('workshop','Oficina de recuperação · 2 bancadas',[[.6,0],[7.4,0],[8,.6],[8,6.4],[7.4,7],[.6,7],[0,6.4],[0,.6]],[[4,'Acesso de serviço']],(a,add)=>{
    a('serviceBench',.65,.6);a('serviceBench',2.65,.6);a('storageShelf',4.65,.6);
    a('inspectionBench',3,2.9);
    a('wallLocker',.65,5.7);a('wallLocker',6.15,5.7);
    a('reinforcedCrate',6.1,2.2);a('reinforcedCrate',6.1,3.6);
    a('airCompressor',.65,2.4);
    add({kind:'asset',asset:'deskTerminal',x:3.8,y:.72,w:.6,h:.45,rotation:0,stackOrder:3});
    add({kind:'label',text:'RECUPERAÇÃO',x:4,y:4.8,size:.27,align:'middle'});
  }),
  template('cargo','Porão de carga · 2 contêineres',[[.7,0],[7.3,0],[8,.7],[8,9.3],[7.3,10],[.7,10],[0,9.3],[0,.7]],[[0,'Proa'],[4,'Popa']],(a,add)=>{
    // Standard containers keep their original dimensions; central aisle remains clear.
    a('cargoContainer',.65,2);a('cargoContainer',4.95,2);
    for(const x of [.8,5.9]) {a('cargoPallet',x,.7);a('reinforcedCrate',x,8.3);}
    add({kind:'label',text:'CARGA',x:4,y:4.8,size:.3,align:'middle'});
    add({kind:'label',text:'TRÂNSITO',x:4,y:5.3,size:.25,align:'middle'});
  }),
  template('medical','Enfermaria · 2 leitos',[[.6,0],[6.4,0],[7,.6],[7,6.4],[6.4,7],[.6,7],[0,6.4],[0,.6]],[[4,'Acesso médico']],(a,add)=>{
    a('labSinkBench',.65,.55);a('medicalCabinet',2.65,.55);a('medicalCabinet',3.85,.55);
    a('sampleFridge',5.55,.6);
    a('surgeryTable',1.05,2.1);a('examBed',4.95,2.1);
    a('medicalTrolley',2.35,2.3);a('medicalTrolley',4.2,2.3);
    a('medicalCabinet',.65,5.7);a('shipPlainDesk',4.75,5.6);
    add({kind:'asset',asset:'deskTerminal',x:5.55,y:5.72,w:.6,h:.45,rotation:0,stackOrder:3});
    add({kind:'label',text:'ENFERMARIA · 2',x:3.5,y:4.95,size:.26,align:'middle'});
  }),
  template('quarters','Alojamento compacto · 4 tripulantes',[[.5,0],[4.5,0],[5,.5],[5,6.5],[4.5,7],[.5,7],[0,6.5],[0,.5]],[[4,'Acesso da tripulação']],(a,add)=>{
    for(const [i,y] of [1,3.4].entries()) {
      a('crewBed',.6,y);a('crewBed',3.4,y);
      add({kind:'label',text:String(i*2+1).padStart(2,'0'),x:1.1,y:y+.9,size:.25,align:'middle'});
      add({kind:'label',text:String(i*2+2).padStart(2,'0'),x:3.9,y:y+.9,size:.25,align:'middle'});
    }
    for(const x of [.55,3.55])add({kind:'asset',asset:'wallLocker',x,y:5.9,w:.9,h:.6,rotation:0});
    add({kind:'asset',asset:'lowCabinet',x:1.9,y:.55,w:1.2,h:.45,rotation:0});
    add({kind:'label',text:'ALOJAMENTO',x:2.5,y:2.8,size:.25,align:'middle'});
  }),
  template('sanitary','Sanitários · 2 cabines + 2 chuveiros',[[0,0],[6,0],[6,7],[0,7]],[[2,'Acesso comum']],(a,add)=>{
    // Four enclosed bays with doors bound to their native partitions.
    for(const x of [2,4]) {
      const wall=add({kind:'partition',points:[{x,y:0},{x,y:4.8}],walls:[{segment:0,start:0,end:1,type:'structural'}]});
      for(const t of [.25,.75])add({kind:'door',wallId:wall,segment:0,t,width:.8,openingType:'door'});
    }
    for(const [x1,x2] of [[0,2],[4,6]]) {
      for(const y of [2.4,4.8])add({kind:'partition',points:[{x:x1,y},{x:x2,y}],walls:[{segment:0,start:0,end:1,type:'structural'}]});
    }
    for(const y of [.65,3.05]) {a('sanitaryToilet',.75,y);a('showerTray',4.55,y);}
    a('washBasin',.7,5.55);a('washBasin',4.7,5.55);
    add({kind:'label',text:'SANITÁRIOS',x:3,y:5.35,size:.25,align:'middle'});
  }),
  template('laboratory','Laboratório · análise de amostras',[[.6,0],[5.4,0],[6,.6],[6,6.4],[5.4,7],[.6,7],[0,6.4],[0,.6]],[[4,'Acesso ao laboratório']],(a,add)=>{
    a('labSinkBench',.6,.6);a('serviceBench',2.6,.6);a('sampleFridge',4.6,.6);
    add({kind:'asset',asset:'labMicroscope',x:2.8,y:.7,w:.35,h:.5,rotation:0,stackOrder:3});
    add({kind:'asset',asset:'sampleAnalyzer',x:3.5,y:.68,w:.8,h:.65,rotation:0,stackOrder:3});
    a('analysisCabinet',.6,2.4);a('sampleFreezer',4,2.4);
    a('inspectionBench',2,4.1);a('medicalCabinet',.6,5.8);
    add({kind:'label',text:'LABORATÓRIO',x:3,y:3.65,size:.25,align:'middle'});
  }),
  template('lifeSupport','Suporte de vida · ar e água',[[.6,0],[5.4,0],[6,.6],[6,7.4],[5.4,8],[.6,8],[0,7.4],[0,.6]],[[4,'Manutenção']],(a,add)=>{
    a('horizontalTank',.65,1);a('horizontalTank',4.05,1);
    a('airCompressor',.65,4.6);a('airCompressor',3.95,4.6);
    a('pumpUnit',.65,6.8);
    a('shipPlainDesk',2.2,.65);
    add({kind:'asset',asset:'deskTerminal',x:2.7,y:.8,w:.6,h:.45,rotation:0,stackOrder:3});
    add({kind:'label',text:'AR / ÁGUA',x:3,y:4.3,size:.25,align:'middle'});
  }),
  template('cabin','Cabine individual · 1 tripulante',[[.5,0],[3.5,0],[4,.5],[4,4.5],[3.5,5],[.5,5],[0,4.5],[0,.5]],[[4,'Acesso privativo']],(a,add)=>{
    a('crewBed',.6,.75);
    add({kind:'asset',asset:'shipPlainDesk',x:2.05,y:.6,w:1.35,h:.8,rotation:0});
    a('operatorSeat',2.4,1.65,180);
    add({kind:'asset',asset:'wallLocker',x:.55,y:3.6,w:.8,h:.6,rotation:0});
    add({kind:'asset',asset:'wallLocker',x:2.65,y:3.6,w:.8,h:.6,rotation:0});
    add({kind:'label',text:'CABINE · 1',x:2,y:3.25,size:.25,align:'middle'});
  }),
  template('laundry','Lavanderia · duas lavadoras e duas secadoras',
    [[0,0],[6,0],[6,7],[0,7]],[[2,'Acesso comum']],(a,add)=>{
      for(const x of [.55,1.8])a('laundryMachine',x,.6);
      for(const x of [3.15,4.3])a('laundryDryer',x,.6);
      a('laundryCart',.7,2.25);
      a('shipPlainDesk',3.8,3.3);
      a('washBasin',.8,5.75);
      a('wallLocker',4.2,5.75);
      add({kind:'label',text:'LAVANDERIA',x:3,y:4.9,size:.27,align:'middle'});
    }),
  template('gym','Academia · cardio e musculação',
    [[0,0],[8,0],[8,7],[0,7]],[[2,'Acesso comum']],(a,add)=>{
      a('gymTreadmill',.7,.65);
      a('gymCycle',2.1,.85);
      a('gymRower',3.35,.65);
      a('gymWeightStation',5.9,.65);
      a('gymDumbbellRack',.65,3.95);
      a('crewBench',.65,5.75);
      a('gymBenchPress',5.55,4.25);
      add({kind:'label',text:'ACADEMIA',x:4,y:4.6,size:.28,align:'middle'});
    }),
  template('captainCabin','Cabine do capitão · escritório e banheiro privativo',
    [[.7,0],[6.3,0],[7,.7],[7,7],[0,7],[0,.7]],[[3,'Acesso privativo']],(a,add)=>{
      add({kind:'door',wallId:'captainCabin',segment:0,t:.5,width:2,openingType:'fortifiedWindow'});
      a('captainBerth',.7,.75);
      a('sideTable',2.45,.85);
      a('shipPlainDesk',4.55,.8);
      add({kind:'asset',asset:'deskTerminal',x:5.25,y:.9,w:.65,h:.5,rotation:0,stackOrder:3});
      a('operatorSeat',5.025,1.85,180);
      a('securitySafe',.7,3.55);
      a('lowCabinet',.65,5.9);
      const wall=add({kind:'partition',points:[{x:4.9,y:7},{x:4.9,y:3.4}]});
      add({kind:'partition',points:[{x:4.9,y:3.4},{x:7,y:3.4}]});
      add({kind:'door',wallId:wall,segment:0,t:.5,width:.9,openingType:'door'});
      a('showerTray',5.45,3.65);
      a('sanitaryToilet',5.95,5.55);
      a('washBasin',5.15,5.9,180);
      add({kind:'label',text:'CAPITÃO',x:3.5,y:4.65,size:.28,align:'middle'});
    }),
  template('corporateArchive','Arquivo corporativo · fitas e documentos',
    [[0,0],[7,0],[7,6],[0,6]],[[1,'Sala da caixa-preta'],[2,'Acesso ao arquivo']],(a,add)=>{
      for(const x of [.7,2,3.3,4.6])a('dataTapeCabinet',x,.65);
      for(const x of [.7,2]){
        a('dataTapeCabinet',x,2.4,180);
        a('dataTapeCabinet',x,3);
      }
      a('dualCustodyVault',.75,4.25);
      a('shipPlainDesk',4.75,4.5,180);
      add({kind:'asset',asset:'deskTerminal',x:4.9,y:4.7,w:.6,h:.45,rotation:180,stackOrder:3});
      add({kind:'asset',asset:'classifiedFile',x:5.7,y:4.7,w:.48,h:.37,rotation:8,stackOrder:3});
      a('operatorSeat',5.22,3.7);
      add({kind:'label',text:'ARQUIVO',x:3.5,y:4.6,size:.27,align:'middle'});
    }),
  template('recorderRoom','Sala da caixa-preta · registros de voo',
    [[0,0],[5,0],[5,6],[0,6]],[[3,'Arquivo corporativo']],(a,add)=>{
      for(const x of [.7,1.45,2.2,2.95,3.7])a('serverCabinet',x,.65);
      a('recorderCradle',2.55,2.35);
      add({kind:'asset',asset:'flightRecorder',x:2.97,y:2.7,w:.66,h:.48,rotation:0,stackOrder:3});
      a('securityMonitor',.75,4.55,180);
      a('operatorSeat',1.325,3.75);
      a('bulkheadAccessReader',.55,1.7);
      add({kind:'label',text:'REGISTRO',x:3.55,y:4.8,size:.25,align:'middle'});
    }),
  template('communications','Comunicações · 2 operadores',[[.6,0],[5.4,0],[6,.6],[6,5.4],[5.4,6],[.6,6],[0,5.4],[0,.6]],[[4,'Acesso às comunicações']],(a,add)=>{
    for(const x of [1,3.4]) {
      a('shipPlainDesk',x,1);
      add({kind:'asset',asset:'communicationsRadio',x:x+.15,y:1.15,w:.65,h:.45,rotation:0,stackOrder:3});
      add({kind:'asset',asset:'deskTerminal',x:x+.9,y:1.15,w:.6,h:.45,rotation:0,stackOrder:3});
      a('operatorSeat',x+.45,2,180);
    }
    a('dataTapeCabinet',1,4.5);a('dataTapeCabinet',3.8,4.5);
    add({kind:'label',text:'COMUNICAÇÕES · 2',x:3,y:3.55,size:.25,align:'middle'});
  }),
  template('security','Segurança e armaria · 2 postos',[[.6,0],[5.4,0],[6,.6],[6,6.4],[5.4,7],[.6,7],[0,6.4],[0,.6]],[[4,'Acesso controlado']],(a,add)=>{
    for(const x of [.65,3.55]) {
      a('weaponLocker',x,.6);a('securityMonitor',x,2.2);a('operatorSeat',x+.55,3.25,180);
    }
    a('securityLocker',.65,5.6);a('securitySafe',4.55,5.6);
    add({kind:'label',text:'SEGURANÇA / ARMARIA',x:3,y:4.65,size:.25,align:'middle'});
  }),
  template('custodyPost','Posto de segurança · vigilância e custódia',
    [[0,0],[7,0],[7,7],[0,7]],[[3,'Cela'],[1,'Interrogatório'],[2,'Acesso controlado']],(a,add)=>{
      a('surveillanceConsole',.65,.55);
      a('operatorSeat',1.65,2.04,180);
      a('evidenceIntakeDesk',4.15,.65);
      a('operatorSeat',4.93,1.75,180);
      a('dualCustodyVault',.7,5.2);
      a('securityLocker',4.9,5.6);
      a('bulkheadAccessReader',2.6,6.32,180);
      add({kind:'label',text:'CUSTÓDIA',x:3.5,y:4.95,size:.28,align:'middle'});
    }),
  template('holdingCell','Cela de contenção · individual',
    [[0,0],[4,0],[4,7],[0,7]],[[1,'Custódia']],(a,add)=>{
      a('detentionBed',.6,.65);
      a('cellSanitary',2.55,.65);
      a('prisonBench',1.1,5.95,180);
      a('surveillanceCamera',.75,5,-135);
      add({kind:'label',text:'CELA',x:2,y:4.2,size:.28,align:'middle'});
    }),
  template('interrogation','Sala de interrogatório · cabine de observação',
    [[0,0],[6,0],[6,7],[0,7]],[[3,'Custódia'],[2,'Observação']],(a,add)=>{
      const divider=add({kind:'partition',points:[{x:0,y:4.85},{x:6,y:4.85}],
        walls:[{segment:0,start:0,end:1,type:'structural'}]});
      add({kind:'door',wallId:divider,segment:0,t:.5,width:2.8,openingType:'fortifiedWindow'});
      a('restraintDesk',2.1,1.25);
      a('surveillanceCamera',4.95,.68,45);
      a('securityMonitor',.45,5.2);
      a('bulkheadAccessReader',4.35,6.32,180);
      add({kind:'label',text:'INTERROGATÓRIO',x:3,y:4,size:.26,align:'middle'});
      add({kind:'label',text:'OBS.',x:3,y:5.78,size:.25,align:'middle'});
    }),
  template('decon','Descontaminação · 2 duchas e antecâmaras',[[.6,0],[5.4,0],[6,.6],[6,7.4],[5.4,8],[.6,8],[0,7.4],[0,.6]],[[0,'Lado contaminado'],[4,'Lado limpo']],(a,add)=>{
    for(const y of [2.4,5.6]) {
      const wall=add({kind:'partition',points:[{x:0,y},{x:6,y}],walls:[{segment:0,start:0,end:1,type:'structural'}]});
      add({kind:'door',wallId:wall,segment:0,t:.5,width:2,openingType:'airlock'});
    }
    for(const x of [.65,4.15]) {a('wallLocker',x,.65);a('wallLocker',x,6.6);}
    a('showerTray',.65,3.4);a('showerTray',4.45,3.4);
    a('washBasin',.8,4.65);a('washBasin',4.6,4.65);
    add({kind:'label',text:'ENTRADA / TRIAGEM',x:3,y:1.7,size:.25,align:'middle'});
    add({kind:'label',text:'DESCONTAMINAÇÃO',x:3,y:4.1,size:.25,align:'middle'});
    add({kind:'label',text:'SAÍDA LIMPA',x:3,y:6.3,size:.25,align:'middle'});
  }),
  template('cargoLift','Porão de içamento · alçapão central',[[.7,0],[9.3,0],[10,.7],[10,9.3],[9.3,10],[.7,10],[0,9.3],[0,.7]],[[0,'Proa'],[4,'Popa']],(a,add)=>{
    a('shipCargoHatch',3,3);
    for(const x of [.65,8.15])for(const y of [3,4.6,6.2])a('reinforcedCrate',x,y);
    a('shipFixedDesk',.8,1);a('storageShelf',7.2,1);
    a('cargoPallet',.8,8.3);a('cargoPallet',8,8.3);
    add({kind:'label',text:'IÇAMENTO DE CARGA',x:5,y:2.25,size:.28,align:'middle'});
    add({kind:'label',text:'ALÇAPÃO · 4 × 4 m',x:5,y:7.6,size:.25,align:'middle'});
  }),
  template('elbow','Curva em L · 2 acessos',[[0,0],[6,0],[6,6],[3,6],[3,3],[0,3]],[[2,'Popa'],[5,'Bombordo']]),
  template('crossroads','Cruzamento em X · 4 acessos',[[3,0],[6,0],[6,3],[9,3],[9,6],[6,6],[6,9],[3,9],[3,6],[0,6],[0,3],[3,3]],[[0,'Proa'],[3,'Boreste'],[6,'Popa'],[9,'Bombordo']]),
  template('servicePassage','Galeria de manutenção · 2,2 m',[[0,0],[2.2,0],[2.2,5],[0,5]],[[0,'Proa'],[2,'Popa']]),
  template('cargoPassage','Corredor de carga · 5 m',[[0,0],[5,0],[5,7],[0,7]],[[0,'Proa'],[2,'Popa']]),
  template('vestibule','Antecâmara · duas portas estanques',[[0,0],[4,0],[4,5],[0,5]],[[0,'Exterior'],[2,'Interior']],(a,add)=>{
    a('washBasin',.6,.85);
    add({kind:'partition',points:[{x:0,y:2.2},{x:4,y:2.2}],walls:[{segment:0,start:0,end:.23,type:'internal'},{segment:0,start:.23,end:.77,type:'open'},{segment:0,start:.77,end:1,type:'internal'}]});
    add({kind:'label',text:'PRESSÃO',x:2,y:3.55,size:.28,align:'middle'});
  }),
  template('transfer','Núcleo vertical · escada e elevador de macas',[[0,0],[9,0],[9,6],[0,6]],[[0,'Proa'],[2,'Popa']],(a,add)=>{
    add({kind:'asset',asset:'freightLift',x:.6,y:.8,w:3,h:3.2,rotation:0});
    a('stairs',6.25,1);
    add({kind:'label',text:'MACAS',x:2.1,y:4.65,size:.3,align:'middle'});
    add({kind:'label',text:'ESCADA',x:7.25,y:3.65,size:.3,align:'middle'});
  }),
  template('emergency','Emergência · sala de procedimentos',[[.6,0],[6.4,0],[7,.6],[7,5.4],[6.4,6],[.6,6],[0,5.4],[0,.6]],[[4,'Triagem'],[2,'Observação']],(a,add)=>{
    a('labSinkBench',.7,.6);a('medicalCabinet',2.85,.6);a('securityMonitor',4.45,.6);
    a('surgeryTable',2.9,2);a('medicalTrolley',1.75,2.4);
    a('medicalCabinet',.7,4.6);a('shipPlainDesk',4.7,4.55);
    add({kind:'asset',asset:'deskTerminal',x:5.1,y:4.65,w:.65,h:.5,rotation:0,stackOrder:3});
    add({kind:'label',text:'EMERGÊNCIA',x:3.5,y:5,size:.28,align:'middle'});
  }),
  template('observation','Observação · 2 leitos monitorados',[[0,0],[6,0],[6,9.5],[0,9.5]],[[3,'Emergência'],[2,'Circulação'],[1,'Isolamento']],(a,add)=>{
    for(const x of [.65,3.55]){
      a('securityMonitor',x,.6);a('examBed',x+.47,1.55);
    }
    a('medicalCabinet',.65,8);a('medicalTrolley',4.6,8);
    add({kind:'label',text:'OBSERVAÇÃO',x:3,y:6.55,size:.28,align:'middle'});
  }),
  template('isolation','Isolamento · leito e paramentação',[[0,0],[6,0],[6,6],[0,6]],[[3,'Acesso clínico']],(a,add)=>{
    const wall=add({kind:'partition',points:[{x:2.35,y:0},{x:2.35,y:6}],walls:[{segment:0,start:0,end:1,type:'structural'}]});
    add({kind:'door',wallId:wall,segment:0,t:.5,width:1.7,openingType:'airlock'});
    a('medicalCabinet',.7,.7);a('washBasin',.85,4.55);
    a('isolationCanopyBed',3.65,1.6);a('securityMonitor',3.4,.65);
    a('medicalTrolley',2.8,1.8);
    add({kind:'label',text:'ISOLAMENTO',x:4,y:4.95,size:.28,align:'middle'});
  }),
  template('triage','Recepção de resgate · triagem e descontaminação',[[0,0],[7,0],[7,8],[0,8]],[[0,'Transferência limpa'],[2,'Recepção EVA']],(a,add)=>{
    const wall=add({kind:'partition',points:[{x:0,y:4},{x:7,y:4}],walls:[{segment:0,start:0,end:1,type:'structural'}]});
    add({kind:'door',wallId:wall,segment:0,t:.5,width:2,openingType:'airlock'});
    a('shipEvacLitter',1,1);a('medicalTrolley',2,1.25);
    a('shipPlainDesk',4.75,.75);a('medicalCabinet',5,2.6);
    a('deconPod',.7,4.85);a('wallLocker',5,4.6);a('crewBench',4.6,6.65);
    for(const [y,text] of [[2.6,'TRIAGEM'],[5.85,'LAVAGEM']])add({kind:'label',text,x:3.5,y,size:.28,align:'middle'});
  }),
  template('morgue','Necrotério · 6 gavetas refrigeradas',[[0,0],[8,0],[8,7],[0,7]],
    [[1,'Autópsia'],[2,'Circulação']],(a,add)=>{
      a('mortuaryBank',.8,.55);
      a('mortuaryBank',4.2,.55);
      a('sealedLitter',.85,3.55);
      a('medicalTrolley',2.05,4.7);
      a('medicalCabinet',5.95,5.7);
      add({kind:'label',text:'NECROTÉRIO',x:4,y:5.75,size:.28,align:'middle'});
    }),
  template('autopsy','Sala de autópsia · 1 mesa',[[0,0],[7,0],[7,7],[0,7]],
    [[3,'Necrotério'],[2,'Circulação']],(a,add)=>{
      a('labSinkBench',.65,.55);
      a('securityMonitor',2.95,.55);
      a('medicalCabinet',5.1,.6);
      a('autopsyStation',2.9,2.15);
      a('medicalTrolley',4.65,2.55);
      a('washBasin',.65,5.85);
      a('shipPlainDesk',4.8,5.6);
      add({kind:'asset',asset:'deskTerminal',x:5.5,y:5.7,w:.65,h:.5,rotation:0,stackOrder:3});
      add({kind:'label',text:'AUTÓPSIA',x:3.5,y:5.75,size:.28,align:'middle'});
    }),
  template('bioContainment','Contenção biológica · câmara e antecâmara',
    [[.65,0],[7.35,0],[8,.65],[8,7],[0,7],[0,.65]],[[3,'Acesso restrito']],(a,add)=>{
      const wall=add({kind:'partition',points:[{x:0,y:4.65},{x:8,y:4.65}],
        walls:[{segment:0,start:0,end:1,type:'structural'}]});
      add({kind:'door',wallId:wall,segment:0,t:.5,width:1.7,openingType:'airlock'});
      a('specimenHoldingChamber',.85,.7);
      a('gloveIsolator',5.25,.7);
      a('specimenTransferCase',6.15,3.4);
      a('securityMonitor',.7,5.55);
      a('wallLocker',6,5.8);
      add({kind:'label',text:'CONTENÇÃO',x:4,y:5.75,size:.28,align:'middle'});
    }),
  template('quarters5','Alojamento · 5 tripulantes',[[0,0],[7,0],[7,7],[0,7]],[[2,'Acesso da tripulação']],(a,add)=>{
    for(const y of [.65,2.95,5.25])a('curtainBerth',.6,y);
    for(const y of [1.95,4.4])a('curtainBerth',4.15,y,180);
    for(let i=0;i<5;i++)add({kind:'asset',asset:'wallLocker',x:3.14+i*.66,y:.6,w:.64,h:.62,rotation:0});
    add({kind:'label',text:'05',x:3.5,y:5.85,size:.32,align:'middle'});
  }),
  template('mess12','Refeitório e briefing · 12 lugares',[[0,0],[10,0],[10,7],[0,7]],[[1,'Convívio'],[3,'Cozinha']],(a,add)=>{
    add({kind:'asset',asset:'diningTable',x:2.15,y:2.9,w:5.7,h:1.2,rotation:0});
    for(let i=0;i<6;i++){
      const x=2.3+i*.95;
      a('operatorSeat',x,2);a('operatorSeat',x,4.3,180);
    }
    a('securityMonitor',4.1,.58);
    for(const x of [1,2.65,5.75,7.4])a('lowCabinet',x,5.94);
    add({kind:'label',text:'REFEITÓRIO · 12',x:5,y:5.62,size:.27,align:'middle'});
  }),
  template('galley','Cozinha e despensa diária',[[0,0],[6,0],[6,7],[0,7]],[[1,'Refeitório'],[3,'Abastecimento']],(a,add)=>{
    a('galleyFridge',.6,.6);a('galleySink',2.1,.6);a('galleyHob',3.35,.6);a('galleyHob',4,.6);
    a('serviceBench',1.95,2.25);
    for(const x of [.6,2.2,3.8])a('lowCabinet',x,5.92);
    add({kind:'label',text:'DESPENSA',x:3,y:5.47,size:.26,align:'middle'});
  }),
  template('lounge','Sala de convívio · descanso',[[0,0],[6,0],[6,7],[0,7]],[[3,'Refeitório'],[1,'Circulação']],(a,add)=>{
    for(const x of [.85,3.15])a('loungeSofa',x,.65);
    a('sideTable',2.7,1.92);
    a('loungeArmchair',1,5.35,180);a('loungeArmchair',4.15,5.35,180);
    a('lowCabinet',2.2,5.94);
    add({kind:'label',text:'CONVÍVIO',x:3,y:3.6,size:.28,align:'middle'});
  }),
  template('cryo12','Hipersono · 12 cápsulas',[[0,0],[11,0],[11,8],[0,8]],[[1,'Enfermaria'],[3,'Tripulação']],(a,add)=>{
    for(const y of [.55,7.15])add({kind:'asset',asset:'shipServiceRail',x:.75,y,w:9.5,h:.3,rotation:0});
    for(let i=0;i<6;i++){
      const x=.95+i*1.6;
      a('cryoPodPlan',x,.85);a('cryoPodPlan',x,4.75,180);
    }
    add({kind:'label',text:'HIPERSONO · 12',x:5.5,y:4.1,size:.28,align:'middle'});
  }),
  ...industrialBays,
  ...vehicleBays,
  ...rescueModules,
];
export const isShipModule = module => module?.elements.some(e=>e.shipModule);

export function shipPorts(project) {
  return project.elements.filter(e=>e.kind==='door'&&e.shipPort&&!e.hidden).flatMap(e=>{
    const root=project.elements.find(r=>r.id===e.wallId&&r.shipModule&&!r.hidden);
    if(!root)return [];
    const p=doorPosition(e,project.elements), edge=wallSegments(root)[e.segment];
    if(!p||!edge)return [];
    const [[ax,ay],[bx,by]]=edge,len=Math.hypot(bx-ax,by-ay);
    // Templates are clockwise in screen coordinates; right-hand normal points out.
    return [{...e,x:p.x,y:p.y,nx:(by-ay)/len,ny:-(bx-ax)/len,root}];
  });
}
const compatible=(a,b)=>a.wallId!==b.wallId&&Math.abs(a.width-b.width)<1e-6&&a.nx*b.nx+a.ny*b.ny<-.999;
export function shipConnections(project) {
  const ports=shipPorts(project),used=new Set(),links=[];
  for(const a of ports)for(const b of ports) {
    if(a.id>=b.id||used.has(a.id)||used.has(b.id)||!compatible(a,b))continue;
    if(Math.hypot(a.x-b.x,a.y-b.y)<1e-5){links.push({from:a.id,to:b.id,x:a.x,y:a.y});used.add(a.id);used.add(b.id);}
  }
  return links;
}
export function redundantShipDoors(project) {
  return new Set(shipConnections(project).map(c=>c.to));
}
const overlap=(a,b)=>a.x<b.x+b.w-.01&&a.x+a.w>b.x+.01&&a.y<b.y+b.h-.01&&a.y+a.h>b.y+.01;
export function shipPlacement(project,module,x,y,snap=true) {
  const box=moduleBounds(module),own=shipPorts({elements:module.elements}),others=shipPorts(project);
  const occupied=new Set(shipConnections(project).flatMap(c=>[c.from,c.to]));
  let point={x,y},target=null,best=1.51;
  if(snap)for(const a of own)for(const b of others){
    if(occupied.has(b.id)||!compatible(a,b))continue;
    const d=Math.hypot(a.x+x-box.x-b.x,a.y+y-box.y-b.y);
    if(d<best){best=d;point={x:b.x-a.x+box.x,y:b.y-a.y+box.y};target=b;}
  }
  const roots=project.elements.filter(e=>e.shipModule);
  const bounds={...box,x:point.x,y:point.y};
  const valid=point.x>=0&&point.y>=0&&point.x+box.w<=project.width&&point.y+box.h<=project.height&&
    !roots.some(e=>overlap(bounds,selectionBounds(e)));
  return {point,target,valid};
}
export function placeShipModule(project,module,x,y,snap=true) {
  const placement=shipPlacement(project,module,x,y,snap);
  if(!placement.valid)throw Error('O módulo sobrepõe outro módulo ou ultrapassa a planta.');
  const result=placeModuleGrid(project,module,placement.point.x,placement.point.y,{rows:1,columns:1,gap:0});
  if(!module.elements.some(e=>e.shipModule==='transfer'))return result;
  const here=activeFloor(project), floors=floorList(project);
  const links=[...(project.connections||[])];
  for(const asset of result.project.elements.filter(e=>result.ids.includes(e.id)&&['stairs','freightLift'].includes(e.asset))){
    for(const [i,floor] of floors.entries()){
      if(floor.id===here)continue;
      if(asset.asset==='stairs'&&Math.abs(i-floors.findIndex(f=>f.id===here))!==1)continue;
      const stop=floor.elements.find(e=>e.asset===asset.asset&&e.kind==='asset'&&
        floor.elements.some(root=>root.id===e.shipOwner&&root.shipModule==='transfer')&&
        Math.abs(e.x+e.w/2-asset.x-asset.w/2)<.01&&Math.abs(e.y+e.h/2-asset.y-asset.h/2)<.01);
      if(stop)links.push({id:uid(),from:{floorId:here,elementId:asset.id},to:{floorId:floor.id,elementId:stop.id}});
    }
  }
  if(links.length)result.project={...result.project,connections:links};
  return result;
}
export function editShipInterior(project,owner,editing) {
  const group=uid();
  return {...project,elements:project.elements.map(e=>{
    if(e.shipOwner!==owner)return e;
    const {groupId,...rest}=e;
    return editing?rest:{...rest,groupId:group};
  })};
}
export function separateShipModule(project,owner) {
  const root=project.elements.find(e=>e.id===owner&&e.shipModule);
  if(!root)throw Error('Selecione um módulo.');
  const members=project.elements.filter(e=>e.shipOwner===owner),box=selectionBounds(root);
  const other=project.elements.filter(e=>e.shipModule&&e.id!==owner).map(selectionBounds);
  for(let distance=3;distance<Math.max(project.width,project.height);distance+=2)
    for(const [dx,dy] of [[distance,0],[-distance,0],[0,distance],[0,-distance]]) {
      const b={...box,x:box.x+dx,y:box.y+dy};
      if(b.x<0||b.y<0||b.x+b.w>project.width||b.y+b.h>project.height||other.some(o=>overlap({...b,x:b.x-1,y:b.y-1,w:b.w+2,h:b.h+2},o)))continue;
      return {...project,elements:project.elements.map(e=>members.includes(e)&&e.kind!=='door'?moveElement(e,dx,dy):e)};
    }
  throw Error('Não há espaço livre para separar o módulo. Amplie a planta.');
}
