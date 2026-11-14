import test from 'node:test';
import assert from 'node:assert/strict';
import { newProject, parseProject } from '../src/blueprints/model.js';
import { prepareEdit } from '../src/blueprints/prepare-edit.js';
import { switchFloor } from '../src/blueprints/floors.js';
import { floorElements } from '../src/blueprints/floor-store.js';

const room = { id: 'room', kind: 'room', x: 2, y: 2, w: 10, h: 10 };
const door = { id: 'door', kind: 'door', wallId: 'room', segment: 0, t: 0, width: 1 };

test('switching floors preserves an existing unsupported opening but still rejects editing it', () => {
  const existing = { ...door, segment:1, t: .5 };
  const project = parseProject(JSON.stringify({
    ...newProject(), activeFloor: 'first', elements: [],
    floors: [{ id:'first', name:'Primeiro' }, { id:'second', name:'Segundo', elements:[
      {...room,joinWalls:true}, {...room,id:'neighbor',x:12}, existing,
    ]}],
  }));
  const expected = floorElements(project,'second');
  const second = prepareEdit(project,switchFloor(project,'second'));
  assert.deepEqual(second.elements,expected);
  const first = prepareEdit(second,switchFloor(second,'first'));
  assert.deepEqual(floorElements(first,'second'),expected);
  assert.deepEqual(prepareEdit(first,switchFloor(first,'second')).elements,expected);
  assert.throws(()=>prepareEdit(second,{...second,elements:second.elements.map(e=>e.kind==='door'?{...e,t:.6}:e)}),/Este trecho está aberto/);
  const empty = {...second,elements:second.elements.filter(e=>e.kind!=='door')};
  assert.throws(()=>prepareEdit(empty,{...empty,elements:[...empty.elements,existing]}),/Este trecho está aberto/);
});

test('an edit fits the opening before returning a saveable snapshot', () => {
  const project = { ...newProject(), elements: [room] };
  const candidate = { ...project, elements: [room, door] };
  const edited = prepareEdit(project, candidate);
  assert.equal(edited.elements[1].t, 0.062);
  assert.equal(candidate.elements[1].t, 0);
  assert.equal(project.elements.length, 1);
  assert.deepEqual(parseProject(JSON.stringify(edited)), edited);
});

test('moving a door on a locked room rejects the edit and preserves the previous snapshot', () => {
  const project = parseProject(
    JSON.stringify({
      ...newProject(),
      elements: [
        { ...room, locked: true },
        { ...door, t: 0.5 },
      ],
    }),
  );
  const before = JSON.stringify(project);
  const candidate = {
    ...project,
    elements: [project.elements[0], { ...project.elements[1], t: 0.8 }],
  };
  assert.throws(() => prepareEdit(project, candidate), /desbloqueie/);
  assert.equal(JSON.stringify(project), before);
});


