import test from 'node:test';
import assert from 'node:assert/strict';
import { newProject, parseProject } from '../src/blueprints/model.js';
import { furniture } from '../src/blueprints/furniture.js';
import { assetCategories } from '../src/blueprints/asset-categories.js';
import { assetInMode } from '../src/blueprints/project-mode.js';
test('barricades retain all four spans and rotated footprints in every editor mode', () => {
  const ids = assetCategories.find((c) => c.id === 'barricades').items;
  assert.equal(new Set(ids).size, 16);
  for (const mode of ['construction', 'ship', 'colony']) {
    const elements = ids.map((asset, i) => {
      const { w, h } = furniture[asset];
      assert.ok(assetInMode({ mode }, asset));
      assert.equal(w, [1.5, 2, 4, 5][i % 4]);
      return { id: 'b' + i, kind: 'asset', asset, x: 4 + i * 4, y: 6, w, h, rotation: 90 };
    });
    const loaded = parseProject(JSON.stringify({ ...newProject(), mode, elements }));
    for (const [i, e] of loaded.elements.entries())
      for (const k of ['asset', 'w', 'h', 'rotation']) assert.equal(e[k], elements[i][k]);
  }
});
