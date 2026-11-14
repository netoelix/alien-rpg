import test from 'node:test';
import assert from 'node:assert/strict';
import {mineCutouts,cutReliefLines} from '../src/blueprints/mine-cutouts.js';
const portal={id:'portal',kind:'asset',asset:'mineIndustrialPortal',x:0,y:0,w:10,h:10,rotation:0};
const horizontal=[[{x:-5,y:5},{x:15,y:5}]];
test('mine entrance removes only the aperture and restores relief when removed',()=>{
  assert.deepEqual(cutReliefLines(horizontal,mineCutouts([portal])),[[{x:-5,y:5},{x:2.5,y:5}],[{x:7.5,y:5},{x:15,y:5}]]);
  assert.deepEqual(cutReliefLines(horizontal,mineCutouts([{...portal,hidden:true}])),horizontal);
  assert.deepEqual(cutReliefLines(horizontal,mineCutouts([{...portal,asset:'mineOpenShaft'}])),horizontal);
});
test('rotated entrances cut vertical relief; disjoint and overlapping cuts remain valid',()=>{
  const result=cutReliefLines([[{x:5,y:-5},{x:5,y:15}]],mineCutouts([{...portal,rotation:90}]));
  assert.equal(result.length,2);
  assert.ok(Math.abs(result[0][1].y-2.5)<1e-8);
  assert.ok(Math.abs(result[1][0].y-7.5)<1e-8);
  const overlapping=cutReliefLines(horizontal,mineCutouts([portal,{...portal,x:2}]));
  assert.equal(overlapping.length,2);
  assert.equal(overlapping[1][0].x,9.5);
  assert.deepEqual(cutReliefLines(horizontal,mineCutouts([{...portal,y:30}])),horizontal);
});

