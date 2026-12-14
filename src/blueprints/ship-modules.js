import { furniture } from './furniture.js';
import { doorPosition, wallSegments, uid, moveElement } from './model.js';
import { moduleBounds, placeModuleGrid } from './modules.js';
import { selectionBounds } from './selection.js';

// Native geometry: no bitmap or bespoke rendering needed for saved projects.
function template(key, name, points, ports, fill) {
  const root = { id: key, kind: 'polygon', name, shipModule: key, shipOwner: key,
    wallLining: key==='corridor'?'technical':['bridge','medical','sanitary','laboratory','security','decon'].includes(key)?'panels':['mess','quarters','cabin'].includes(key)?'padded':['cryo','lifeSupport'].includes(key)?'ducts':['ai','communications'].includes(key)?'servers':['eva','escape','engineering','workshop','cargo','cargoLift'].includes(key)?'technical':'none',
    groupId: key, points: points.map(([x,y])=>({x,y})),
    floorFinish: {type: key==='mess'?'tiles':'plates', size:1, opacity:.12} };
  const elements=[root];
  const add=e=>{const id=`${key}-${elements.length}`;elements.push({...e,id,shipOwner:key,groupId:key});return id;};
  const asset=(type,x,y,rotation=0)=>add({kind:'asset',asset:type,x,y,w:furniture[type].w,h:furniture[type].h,rotation});
  ports.forEach(([segment,label])=>add({kind:'door',wallId:key,segment,t:.5,width:2,openingType:'airlock',shipPort:label}));
  fill?.(asset,add);
  return {type:'alien-blueprint-module',version:1,name,selectedId:key,elements};
}
const room=[[1,0],[11,0],[12,1],[12,9],[11,10],[1,10],[0,9],[0,1]];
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
  template('junction','Junção em T · 3 acessos',[[0,0],[12,0],[12,4],[8,4],[8,8],[4,8],[4,4],[0,4]],[[1,'Boreste'],[4,'Popa'],[7,'Bombordo']],(a)=>{
    a('wallLocker',4.5,.2);a('wallLocker',6.3,.2);
  }),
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
  return placeModuleGrid(project,module,placement.point.x,placement.point.y,{rows:1,columns:1,gap:0});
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
