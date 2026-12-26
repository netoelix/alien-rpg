import test from 'node:test';
import assert from 'node:assert/strict';
import { newProject,parseProject } from '../src/blueprints/model.js';
import { shipTemplates,placeShipModule,shipConnections,shipPorts,shipPlacement,editShipInterior,separateShipModule,redundantShipDoors } from '../src/blueprints/ship-modules.js';
import { rotateModule } from '../src/blueprints/modules.js';
import { copyBlueprint,pasteBlueprint,draftRemoval } from '../src/blueprints/clipboard.js';
import { applyEdit,startHistory,undoEdit,redoEdit } from '../src/blueprints/edit-history.js';
import { assetInMode } from '../src/blueprints/project-mode.js';
const empty=()=>({...newProject(),mode:'ship',width:80,height:60});
const docking=()=>{
 const a=placeShipModule(empty(),shipTemplates[0],24,2);
 return placeShipModule(a.project,shipTemplates[1],27.5,11.5).project;
};
test('native ship templates persist with their equipment, doors, ownership and ship mode',()=>{
 for(const t of shipTemplates){
  const p=placeShipModule(empty(),t,20,20).project;
  const loaded=parseProject(JSON.stringify(p));
  assert.equal(loaded.mode,'ship');assert.equal(loaded.elements.length,t.elements.length);
  const root=loaded.elements.find(e=>e.shipModule);
  assert.ok(root);assert.ok(loaded.elements.every(e=>e.shipOwner===root.id&&e.groupId===root.groupId));
  assert.equal(shipPorts(loaded).length,t.elements.filter(e=>e.shipPort).length);
 }
 assert.equal(assetInMode({mode:'ship'},'commandBench'),true);
 assert.equal(assetInMode({mode:'ship'},'gardenTree'),false);
});
test('matching doors snap, persist and share one symbol; incompatible orientations do not dock',()=>{
 const p=docking();assert.equal(shipConnections(p).length,1);
 assert.equal(redundantShipDoors(p).size,1);
 assert.deepEqual(shipConnections(parseProject(JSON.stringify(p))),shipConnections(p));
 const a=placeShipModule(empty(),shipTemplates[0],24,2).project;
 const rotated=rotateModule(shipTemplates[1],1);
 assert.equal(shipPlacement(a,rotated,28,12).target,null);
 assert.throws(()=>placeShipModule(a,shipTemplates[0],25,3),/sobrepõe/);
 assert.throws(()=>placeShipModule(a,shipTemplates[0],79,59),/ultrapassa/);
});
test('quarter-turns preserve port directions and full rotation returns to original footprint',()=>{
 let m=shipTemplates[4];for(let i=0;i<4;i++)m=rotateModule(m,1);
 const p=placeShipModule(empty(),m,24,20).project;
 const original=placeShipModule(empty(),shipTemplates[4],24,20).project;
 assert.deepEqual(shipPorts(p).map(({x,y,nx,ny})=>({x,y,nx,ny})),shipPorts(original).map(({x,y,nx,ny})=>({x,y,nx,ny})));
});
test('separation restores free entrances, and undo/redo restores docking exactly',()=>{
 const p=docking(), owner=p.elements.find(e=>e.shipModule==='corridor').id;
 const h=applyEdit(startHistory(p),separateShipModule(p,owner));
 assert.equal(shipConnections(h.project).length,0);
 assert.deepEqual(undoEdit(h).project,p);assert.deepEqual(redoEdit(undoEdit(h)).project,h.project);
});
test('interior editing retains ownership; copying remaps owners and removing a module releases peer',()=>{
 const p=docking(), root=p.elements.find(e=>e.shipModule==='corridor');
 const edited=editShipInterior(p,root.id,true);
 assert.ok(edited.elements.filter(e=>e.shipOwner===root.id).every(e=>!e.groupId));
 assert.equal(shipConnections(edited).length,1);
 const closed=editShipInterior(edited,root.id,false);
 const ids=closed.elements.filter(e=>e.shipOwner===root.id).map(e=>e.id);
 const copy=pasteBlueprint(closed,copyBlueprint(closed,ids),15,0);
 const newRoot=copy.project.elements.find(e=>e.id===copy.selectedId);
 assert.ok(copy.project.elements.filter(e=>copy.ids.includes(e.id)).every(e=>e.shipOwner===newRoot.id));
 assert.equal(shipConnections(draftRemoval(closed,ids)).length,0);
});

test('wall linings survive saving and remain part of the room rather than standalone assets',()=>{
 const p=placeShipModule(empty(),shipTemplates[1],10,10).project;
 const restored=parseProject(JSON.stringify(p));
 assert.equal(restored.elements.find(e=>e.shipModule).wallLining,'technical');
 assert.equal(restored.elements.filter(e=>e.asset==='shipTechnicalLiner').length,0);
 for(const wallLining of ['panels','padded','none']) {
  const changed={...p,elements:p.elements.map(e=>e.shipModule?{...e,wallLining}:e)};
  assert.equal(parseProject(JSON.stringify(changed)).elements.find(e=>e.shipModule).wallLining,wallLining);
 }
 assert.throws(()=>parseProject(JSON.stringify({...p,elements:p.elements.map(e=>e.shipModule?{...e,wallLining:'invalid'}:e)})),/Revestimento/);
});

test('EVA retains its internal airlock binding after rotation and copying; escape has four individual pods',()=>{
 const m=shipTemplates.find(m=>m.selectedId==='eva');
 const p=placeShipModule(empty(),rotateModule(m,1),10,10).project;
 const loaded=parseProject(JSON.stringify(p));
 const partition=loaded.elements.find(e=>e.kind==='partition');
 assert.ok(partition);
 assert.equal(loaded.elements.filter(e=>e.kind==='door').length,3);
 assert.equal(loaded.elements.filter(e=>e.kind==='door'&&e.wallId===partition.id).length,1);
 assert.equal(shipPorts(loaded).length,1);
 assert.equal(shipTemplates.find(m=>m.selectedId==='escape').elements.filter(e=>e.asset==='shipEscapePod').length,4);
});


test('octagonal AI room uses server walls and an independently editable desktop terminal',()=>{
 const module=shipTemplates.find(m=>m.selectedId==='ai');
 const root=module.elements.find(e=>e.shipModule);
 assert.equal(root.points.length,8);assert.equal(root.wallLining,'servers');
 assert.equal(module.elements.filter(e=>e.asset==='operatorSeat').length,1);
 assert.equal(module.elements.filter(e=>e.asset==='shipPlainDesk').length,1);
 assert.equal(module.elements.filter(e=>e.asset==='deskTerminal').length,1);
 const restored=parseProject(JSON.stringify(placeShipModule(empty(),module,10,10).project));
 assert.equal(restored.elements.find(e=>e.asset==='deskTerminal').stackOrder,3);
 assert.equal(restored.elements.find(e=>e.shipModule).wallLining,'servers');
});

test('habitation capacities and sanitary partition doors survive quarter-turn placement',()=>{
 const quarters=shipTemplates.find(m=>m.selectedId==='quarters');
 assert.equal(quarters.elements.filter(e=>e.asset==='crewBed').length,4);
 const medical=shipTemplates.find(m=>m.selectedId==='medical');
 assert.equal(medical.elements.filter(e=>['surgeryTable','examBed'].includes(e.asset)).length,2);
 const sanitary=shipTemplates.find(m=>m.selectedId==='sanitary');
 let rotated=sanitary;
 for(let turns=0;turns<4;turns++) {
  const p=parseProject(JSON.stringify(placeShipModule(empty(),rotated,10,10).project));
  const doors=p.elements.filter(e=>e.kind==='door'&&!e.shipPort);
  assert.equal(doors.length,4);
  assert.ok(doors.every(d=>p.elements.some(e=>e.id===d.wallId&&e.kind==='partition')));
  assert.equal(shipPorts(p).length,1);
  assert.equal(p.elements.filter(e=>e.asset==='sanitaryToilet').length,2);
  assert.equal(p.elements.filter(e=>e.asset==='showerTray').length,2);
  rotated=rotateModule(rotated,1);
 }
});

test('recovery fittings are ship-only and survive a save/load cycle',()=>{
 const ids=['shipTowBase','shipTensioner','shipDockRing','shipEvaStation'];
 const elements=ids.map((asset,i)=>({id:'fitting'+i,asset,kind:'asset',x:i*4,y:1,w:2,h:2,rotation:0}));
 for(const asset of ids){
  assert.ok(assetInMode(empty(),asset));
  assert.equal(assetInMode({mode:'construction'},asset),false);
  assert.equal(assetInMode({mode:'colony'},asset),false);
 }
 assert.deepEqual(parseProject(JSON.stringify({...empty(),elements})).elements.map(e=>e.asset),ids);
});

test('ship corridors share 3 m ends, integrated lining and clear 2 m ports',()=>{
 for(const [key,count] of Object.entries({corridor:2,junction:3,elbow:2,crossroads:4})){
  const template=shipTemplates.find(t=>t.selectedId===key);
  const root=template.elements[0];
  assert.equal(root.wallLining,'technical');
  assert.equal(template.elements.length,count+1);
  for(const door of template.elements.slice(1)){
   const a=root.points[door.segment],b=root.points[(door.segment+1)%root.points.length];
   assert.equal(Math.hypot(a.x-b.x,a.y-b.y),3);
   assert.equal(door.width,2);
   assert.equal(door.t,.5);
  }
 }
});

import { addFloor } from '../src/blueprints/floors.js';
test('aligned transfer modules connect adjacent stairs and all lift stops',()=>{
 const hub=shipTemplates.find(t=>t.selectedId==='transfer');
 let p=placeShipModule(empty(),hub,4,4).project;
 for(let i=0;i<2;i++)p=placeShipModule(addFloor(p),hub,4,4).project;
 assert.equal(parseProject(JSON.stringify(p)).connections.length,5);
});

import {moduleFolders} from '../src/blueprints/ship-catalog.js';
test('ship folders cover every module once and support accent-insensitive search',()=>{
 const ids=moduleFolders().flatMap(g=>g.items.map(t=>t.selectedId));
 assert.deepEqual(ids.sort(),shipTemplates.map(t=>t.selectedId).sort());
 assert.equal(moduleFolders('REFEITORIO')[0].items.length,2);
 assert.equal(moduleFolders('circulacao')[0].items.length,8);
 for(const [id,asset,count] of [['quarters5','curtainBerth',5],['quarters5','wallLocker',5],['mess12','operatorSeat',12],['cryo12','cryoPodPlan',12]]){
 assert.equal(shipTemplates.find(t=>t.selectedId===id).elements.filter(e=>e.asset===asset).length,count);
 }
});

import {assetCategories} from '../src/blueprints/asset-categories.js';
import {legacyAssets} from '../src/blueprints/legacy-assets.js';
import {toolInMode} from '../src/blueprints/project-mode.js';
test('ship toolbar and standalone catalog include all prefabricated equipment',()=>{
 assert.ok(toolInMode(empty(),'module'));
 assert.equal(toolInMode({mode:'colony'},'module'),false);
 const catalog=new Set(assetCategories.flatMap(c=>c.items));
 for(const t of shipTemplates)for(const e of t.elements.filter(e=>e.kind==='asset')){
  assert.ok(catalog.has(e.asset)&&!legacyAssets[e.asset]&&assetInMode(empty(),e.asset),e.asset);
 }
});

import {doorPosition} from '../src/blueprints/model.js';
test('industrial deck keeps door approaches clear and links ten shared ports',()=>{
 let p=empty();
 const keys=['reactorBay','driveControl','engineBay','switchgear','recoveryOps','towBay','hullService','salvageIntake','reserves'];
 for(const [i,key] of keys.entries()){
  const t=shipTemplates.find(m=>m.selectedId===key);
  p=placeShipModule(p,t,1+8*(i%3),1+8*Math.floor(i/3),false).project;
  for(const door of t.elements.filter(e=>e.shipPort)){
   const {x,y}=doorPosition(door,t.elements);
   for(const item of t.elements.filter(e=>e.kind==='asset')){
    assert.ok(item.x+item.w<=x-1||item.x>=x+1||item.y+item.h<=y-1||item.y>=y+1,key+' '+door.shipPort+' '+item.asset);
   }
  }
 }
 assert.equal(shipConnections(parseProject(JSON.stringify(p))).length,10);
});

test('EVA staging, rescue and E05 capacity persist with aligned boarding ports',()=>{
 const get=key=>shipTemplates.find(t=>t.selectedId===key);
 const count=(key,asset)=>get(key).elements.filter(e=>e.asset===asset).length;
 assert.equal(count('eva13','shipSuitRack'),13);
 assert.equal(count('eva13','shipEvaStation'),1);
 assert.equal(count('lifeboat','operatorSeat'),6);
 assert.equal(count('lifeboat','shipEvacLitter'),2);
 assert.equal(count('evacHub','shipDockRing'),2);
 assert.equal(get('evaLock').elements.filter(e=>e.openingType==='airlock').length,2);
 let p=placeShipModule(empty(),get('evacHub'),1,9).project;
 for(const x of [1,8])p=placeShipModule(p,get('lifeboat'),x,1).project;
 assert.equal(shipConnections(parseProject(JSON.stringify(p))).length,2);
});

test('custody wing keeps the cell off the corridor and the observation window separate',()=>{
 let p=empty();
 for(const [key,x] of [['holdingCell',1],['custodyPost',5],['interrogation',12]]){
  p=placeShipModule(p,shipTemplates.find(t=>t.selectedId===key),x,1).project;
 }
 const saved=parseProject(JSON.stringify(p));
 const linked=new Set(shipConnections(saved).flatMap(c=>[c.from,c.to]));
 assert.equal(linked.size,4);
 const free=shipPorts(saved).filter(port=>!linked.has(port.id));
 assert.deepEqual(free.map(port=>port.shipPort).sort(),['Acesso controlado','Observação']);
 const partition=saved.elements.find(e=>e.kind==='partition');
 assert.equal(saved.elements.find(e=>e.wallId===partition.id).openingType,'fortifiedWindow');
});

test('waste bays keep the cross aisle and all three corridor exits clear',()=>{
 let p=empty();
 for(const [i,key] of ['incinerator','wasteProcessing','industrialRecycling'].entries()){
  const bay=shipTemplates.find(t=>t.selectedId===key);
  p=placeShipModule(p,bay,1+i*8,1).project;
  for(const e of bay.elements.filter(e=>e.kind==='asset')){
   const across=e.y+e.h<=3||e.y>=5||e.x+e.w<=3&&i===0;
   const exit=e.y+e.h<=5||e.x+e.w<=3||e.x>=5;
   assert.ok(across&&exit,key+' '+e.asset);
  }
 }
 const saved=parseProject(JSON.stringify(p));
 const linked=new Set(shipConnections(saved).flatMap(c=>[c.from,c.to]));
 assert.equal(linked.size,4);
 assert.deepEqual(shipPorts(saved).filter(e=>!linked.has(e.id)).map(e=>[e.x,e.y]),[[5,9],[13,9],[21,9]]);
});

test('vehicle deck keeps the five-metre lane clear and separates crew and docking ports',()=>{
 let p=empty();
 for(const [key,x] of [['vehicleHangar',1],['vehicleDock',13],['auxiliaryWorkshop',23]]){
  const bay=shipTemplates.find(t=>t.selectedId===key);
  for(const e of bay.elements.filter(e=>e.kind==='asset')){
   assert.ok(e.y+e.h<=6.5 || e.y>=11.5,key+' '+e.asset);
  }
  p=placeShipModule(p,bay,x,1).project;
 }
 const saved=parseProject(JSON.stringify(p));
 const linked=new Set(shipConnections(saved).flatMap(c=>[c.from,c.to]));
 const ports=shipPorts(saved);
 assert.equal(linked.size,4);
 for(const port of ports.filter(e=>linked.has(e.id))){
  assert.equal(port.width,5);
  assert.equal(port.y,10);
 }
 assert.deepEqual(ports.filter(e=>!linked.has(e.id)).map(e=>e.width).sort(),[2,2,2,5]);
 const wall=saved.elements.find(e=>e.kind==='partition');
 const inner=saved.elements.find(e=>e.wallId===wall.id);
 assert.equal(inner.width,5);
 assert.equal(inner.openingType,'airlock');
 assert.equal(doorPosition(inner,saved.elements).x,ports.find(e=>e.shipPort==='Acoplamento externo').x);
});

test('crew amenities retain equipment, private access and bathroom after rotation',()=>{
 for(const [key,expected] of [
  ['laundry',{laundryMachine:2,laundryDryer:2,laundryCart:1}],
  ['gym',{gymTreadmill:1,gymCycle:1,gymRower:1,gymBenchPress:1,gymWeightStation:1}],
  ['captainCabin',{captainBerth:1,deskTerminal:1,showerTray:1,sanitaryToilet:1,washBasin:1}],
 ]){
  let bay=shipTemplates.find(t=>t.selectedId===key);
  for(let i=0;i<4;i++){
   const p=parseProject(JSON.stringify(placeShipModule(empty(),bay,5,5).project));
   assert.equal(shipPorts(p).length,1);
   for(const [asset,count] of Object.entries(expected)){
    assert.equal(p.elements.filter(e=>e.asset===asset).length,count,asset);
   }
   if(key==='captainCabin'){
    const door=p.elements.find(e=>e.openingType==='door');
    assert.ok(p.elements.some(e=>e.id===door.wallId&&e.kind==='partition'));
    assert.ok(p.elements.some(e=>e.openingType==='fortifiedWindow'));
   }
   bay=rotateModule(bay,1);
  }
 }
});
import {revealVentLayer} from '../src/blueprints/element-layer.js';
test('vent tool reveals hidden ducts without unlocking protected layers or changing decks',()=>{
 const p=empty();
 p.layers.find(l=>l.id==='vents').visible=false;
 const visible=revealVentLayer(p);
 assert.equal(visible.layers.find(l=>l.id==='vents').visible,true);
 assert.equal(visible.elements,p.elements);
 assert.equal(revealVentLayer(visible),visible);
 assert.deepEqual(undoEdit(applyEdit(startHistory(p),visible)).project,p);
 p.layers.find(l=>l.id==='vents').locked=true;
 assert.equal(revealVentLayer(p),p);
});
