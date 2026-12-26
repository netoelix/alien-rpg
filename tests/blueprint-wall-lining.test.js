import test from 'node:test';
import assert from 'node:assert/strict';
import {insetLoop,loopSamples,liningRayDepth} from '../src/blueprints/wall-lining-geometry.js';
import {newProject,parseProject,wallSegments} from '../src/blueprints/model.js';
import {shipTemplates} from '../src/blueprints/ship-modules.js';
test('continuous wall corners share inset vertices in either winding',()=>{
 const p=[[0,0],[10,0],[10,8],[0,8]],expected=[[.5,.5],[9.5,.5],[9.5,7.5],[.5,7.5]];
 assert.deepEqual(insetLoop(p,.5),expected);
 assert.deepEqual(insetLoop([...p].reverse(),.5),[...expected].reverse());
 const concave=[[0,0],[8,0],[8,3],[3,3],[3,8],[0,8]];
 assert.deepEqual(insetLoop(concave,.5)[3],[2.5,2.5]);
});
test('curved walls retain lining through save and provide finite continuous offsets',()=>{
 const e={id:'curve',kind:'ellipse',x:2,y:2,w:10,h:8,wallLining:'ducts'};
 const p=parseProject(JSON.stringify({...newProject(),elements:[e]}));
 assert.equal(p.elements[0].wallLining,'ducts');
 const points=wallSegments(p.elements[0]).map(e=>e[0]);
 const inset=insetLoop(points,.5);
 assert.equal(inset.length,64);assert.ok(inset.flat().every(Number.isFinite));
 assert.ok(loopSamples(points,.9).length<64);
});
test('bridge operators face their terminals',()=>{
 const chairs=shipTemplates[0].elements.filter(e=>e.asset==='operatorSeat');
 assert.equal(chairs.length,10);assert.ok(chairs.every(e=>e.rotation===180));
});

test('AI doorway jamb reaches the chamfered server lining in both windings',()=>{
 const points=shipTemplates.find(m=>m.selectedId==='ai').elements.find(e=>e.shipModule).points.map(p=>[p.x,p.y]);
 for(const loop of [points,[...points].reverse()]) {
  for(const x of [1.72,3.88]) {
   const point=[x,5.6],direction=[0,-1];
   const outer=liningRayDepth(point,direction,insetLoop(loop,.2));
   const inner=liningRayDepth(point,direction,insetLoop(loop,.8));
   assert.ok(outer>=.2-1e-8);
   assert.ok(inner>.95 && inner<1.2);
   assert.ok(inner>outer);
   assert.equal(liningRayDepth(point,[0,1],insetLoop(loop,.8)),Infinity);
  }
 }
});
import { corridorOutline } from '../src/blueprints/wall-lining-geometry.js';
test('corridor lining follows bends and extends only through open ends',()=>{
 for(const wallLining of ['technical','padded','panels','servers','ducts','none']){
 const e={kind:'corridor',id:'passage',points:[{x:2,y:4},{x:9,y:4},{x:9,y:12}],width:3,closedEnd:true,wallLining};
 const c=parseProject(JSON.stringify({...newProject(),elements:[e]})).elements[0];
 assert.equal(c.wallLining,wallLining);
 const loop=corridorOutline(c);
 assert.equal(loop[0][0],1);
 assert.equal(Math.max(...loop.map(v=>v[1])),12);
 assert.ok(insetLoop(loop,.52).flat().every(Number.isFinite));
 }
});
