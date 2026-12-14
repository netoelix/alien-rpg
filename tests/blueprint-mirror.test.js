import test from 'node:test';
import assert from 'node:assert/strict';
import {newProject,parseProject} from '../src/blueprints/model.js';
import {copyBlueprint,pasteBlueprint} from '../src/blueprints/clipboard.js';
import {startHistory,applyEdit,undoEdit,redoEdit} from '../src/blueprints/edit-history.js';
import {createServer} from 'vite';
const bed={id:'bed',kind:'asset',asset:'bunkPod',x:2,y:2,w:1.2,h:2.4,rotation:90};
const project=()=>({...newProject(),elements:[bed]});
test('mirror state survives save and copy without moving or rotating the bed',()=>{
 const p=parseProject(JSON.stringify({...project(),elements:[{...bed,flipX:false,flipY:true}]}));
 assert.equal(p.elements[0].flipY,true);
 assert.equal(p.elements[0].rotation,90);
 const copied=pasteBlueprint(p,copyBlueprint(p,'bed'),5,5).project;
 assert.equal(copied.elements.at(-1).flipY,true);
 assert.equal(copied.elements.at(-1).flipX,false);
 assert.throws(()=>parseProject(JSON.stringify({...project(),elements:[{...bed,flipY:'true'}]})),/Espelhamento/);
 assert.equal(parseProject(JSON.stringify(project())).elements[0].flipY,undefined);
});
test('mirror changes are undoable and redoable',()=>{
 const initial=startHistory(project());
 const changed=applyEdit(initial,{...project(),elements:[{...bed,flipY:true}]});
 assert.deepEqual(undoEdit(changed).project,initial.project);
 assert.equal(redoEdit(undoEdit(changed)).project.elements[0].flipY,true);
});
test('export reflects each instance around its own center without duplicating shared artwork',async()=>{
 const server=await createServer({server:{middlewareMode:true,hmr:false},optimizeDeps:{noDiscovery:true,include:[]}});
 try {
  const {renderFloorSVG}=await server.ssrLoadModule('/src/blueprints/foundry/render.jsx');
  const p={...project(),elements:[bed,{...bed,id:'flipped',x:5,flipY:true},{...bed,id:'horizontal',x:8,flipX:true}]};
  const svg=renderFloorSVG(p,800,600);
  assert.match(svg,/rotate\(90\) scale\(1 -1\)/);
  assert.match(svg,/rotate\(90\) scale\(-1 1\)/);
  assert.match(svg,/rotate\(90\) scale\(1 1\)/);
  assert.equal((svg.match(/<g id="[^"]*bunkPod/g)||[]).length,1);
 } finally {await server.close();}
});
