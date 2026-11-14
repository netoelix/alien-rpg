import test from 'node:test';
import assert from 'node:assert/strict';
import { newProject, parseProject, wallSegments } from '../src/blueprints/model.js';
import { addFloor } from '../src/blueprints/floors.js';
import { floorList, activeFloor } from '../src/blueprints/floor-store.js';
import { addConnections, pruneConnections } from '../src/blueprints/connections.js';
import { buildFoundryPackage } from '../src/blueprints/foundry/package.js';
import {prepareFoundryImport} from '../src/blueprints/foundry/importer.js';
test('mine accesses roundtrip and export paired destinations restricted to their aperture', () => {
  for (const type of [
    'mineRockMouth',
    'mineIndustrialPortal',
    'mineRailPortal',
    'mineOpenShaft',
    'mineHoistHead',
    'mineIncline',
  ]) {
    let p = addFloor(newProject(), false, true);
    const target = floorList(p).find((f) => f.id !== activeFloor(p)).id;
    p = addConnections(p, [target], type, 10, 10);
    p = parseProject(JSON.stringify(p));
    assert.equal(pruneConnections(p).connections.length, 1);
    const bundle = buildFoundryPackage(p, { pixelsPerMeter: 50 });
    assert.equal(prepareFoundryImport(bundle,new Map(bundle.scenes.map(s=>[s.key,`maps/${s.key}.png`]))).length,2);
    assert.equal(bundle.accesses.length, 2);
    assert.equal(bundle.accesses[0].targets[0], bundle.accesses[1].key);
    assert.equal(bundle.accesses[1].targets[0], bundle.accesses[0].key);
    assert.ok(bundle.accesses.every((a) => a.name && a.polygon.length === 4));
    assert.ok(bundle.accesses[0].polygon[0].x > 500);
  }
});
test('rock walls export a bounded structural boundary, not decorative fissures', () => {
  const room = {
    id: 'cave',
    kind: 'polygon',
    points: [
      { x: 5, y: 5 },
      { x: 20, y: 5 },
      { x: 24, y: 14 },
      { x: 15, y: 22 },
      { x: 5, y: 16 },
    ],
  };
  room.walls = wallSegments(room).map((_, segment) => ({
    segment,
    start: 0,
    end: 1,
    type: 'rock',
  }));
  const p = parseProject(JSON.stringify({ ...newProject(), elements: [room] }));
  const scene = buildFoundryPackage(p).scenes[0];
  assert.ok(scene.geometry.barriers.length >= 5);
  assert.ok(scene.geometry.barriers.length < 30);
});

