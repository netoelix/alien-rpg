import test from 'node:test';
import assert from 'node:assert/strict';
import { newProject, parseProject } from '../src/blueprints/model.js';
import { assetInMode, projectModes } from '../src/blueprints/project-mode.js';
import { furniture } from '../src/blueprints/furniture.js';
import { traceChoices, pathPreset, isTraceType } from '../src/blueprints/path-tools.js';
import {
  newRecoveryKey,
  legacyKey,
  saveRecovery,
  listRecoveries,
  loadRecovery,
} from '../src/blueprints/recovery.js';

function store() {
  const values = new Map();
  return {
    get length() {
      return values.size;
    },
    key: (index) => Array.from(values.keys())[index],
    setItem: (key, value) => values.set(key, value),
    getItem: (key) => values.get(key) ?? null,
    removeItem: (key) => values.delete(key),
  };
}

test('Cópias homônimas em duas abas, atualização, remoção e leitura do formato antigo', () => {
  const db = store(),
    a = newRecoveryKey(),
    b = newRecoveryKey();
  const project = newProject();
  db.setItem('unrelated', 'other');
  db.setItem(legacyKey, JSON.stringify(project));
  saveRecovery(db, a, { ...project, width: 40 });
  saveRecovery(db, b, { ...project, width: 70 });
  saveRecovery(db, a, { ...project, width: 60 });
  assert.equal(listRecoveries(db).length, 3);
  assert.equal(loadRecovery(db, a, parseProject).width, 60);
  assert.equal(loadRecovery(db, b, parseProject).width, 70);
  assert.throws(() => saveRecovery(db, legacyKey, project));
  assert.equal(loadRecovery(db, legacyKey, parseProject).width, project.width);
  db.removeItem(a);
  assert.throws(() => loadRecovery(db, a, parseProject));
  assert.equal(listRecoveries(db).length, 2);
  assert.equal(db.getItem('unrelated'), 'other');
});

test('Cópia inválida e falta de espaço não impedem recuperar outra sessão', () => {
  const db = store(),
    key = newRecoveryKey();
  db.setItem(legacyKey, '{');
  saveRecovery(db, key, newProject());
  db.setItem = () => {
    throw new Error('quota');
  };
  assert.throws(() => saveRecovery(db, key, newProject()), /quota/);
  assert.equal(listRecoveries(db).length, 2);
  assert.throws(() => loadRecovery(db, legacyKey, parseProject));
  assert.ok(loadRecovery(db, key, parseProject));
});

test('Cada peça tem ao menos um modo e serviços públicos são compartilhados', () => {
  for (const id of Object.keys(furniture))
    assert.ok(
      projectModes.some(([mode]) => assetInMode({ mode }, id)),
      id,
    );
  for (const id of [
    'stationPhone',
    'stationGuide',
    'stationSOS',
    'stationScanner',
    'railSegment',
    'vendingMachine',
  ])
    for (const [mode] of projectModes) assert.ok(assetInMode({ mode }, id), id);
  assert.equal(assetInMode({ mode: 'ship' }, 'gardenTree'), false);
});

test('Traçados decorativos não incluem corredores ou dutos e têm largura inicial definida', () => {
  for (const type of ['vent', 'corridor', 'unknown']) assert.equal(isTraceType(type), false);
  assert.equal(pathPreset('path').width, 1.5);
  assert.equal(new Set(traceChoices.map(([id]) => id)).size, traceChoices.length);
  for (const [id] of traceChoices) {
    assert.ok(isTraceType(id));
    assert.equal(pathPreset(id).tool, 'trace');
    assert.ok(pathPreset(id).width > 0);
  }
});
