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
