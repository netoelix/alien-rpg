import test from 'node:test';
import assert from 'node:assert/strict';
import { groupVariants, sizeLabel, variantSearch } from '../src/blueprints/asset-variants.js';
import { furniture } from '../src/blueprints/furniture.js';
import { assetCategories } from '../src/blueprints/asset-categories.js';
import { assetInMode, projectModes } from '../src/blueprints/project-mode.js';
import { wallLinings, validWallLining } from '../src/blueprints/wall-linings.js';
import { newProject, parseProject } from '../src/blueprints/model.js';

test('Variant groups retain every selectable ID exactly once in each mode', () => {
  for (const [mode] of projectModes) {
    for (const category of assetCategories) {
      const ids = category.items.filter((id) => assetInMode({ mode }, id));
      const grouped = groupVariants(ids);
      assert.deepEqual(grouped.flatMap((g) => g.ids).sort(), ids.sort());
      for (const group of grouped.filter((g) => g.name)) {
        const widths = group.ids.map((id) => furniture[id].w);
        assert.deepEqual(
          widths,
          [...widths].sort((a, b) => a - b),
        );
      }
    }
  }
});
test('Filtering a family only offers matching variants and keeps unrelated items separate', () => {
  const ids = ['barricadePanel500', 'barricadeRail200', 'barricadePanel150', 'crewBench'];
  assert.deepEqual(
    groupVariants(ids).map((g) => g.ids),
    [[ids[2], ids[0]], [ids[1]], [ids[3]]],
  );
  assert.equal(sizeLabel(ids[2]), '1,5 m');
});
test('Wall lining registry reads all original codes in all supported shapes', () => {
  const shapes = [
    { kind: 'room', x: 2, y: 2, w: 7, h: 5 },
    { kind: 'ellipse', x: 2, y: 2, w: 7, h: 5 },
    {
      kind: 'polygon',
      points: [
        { x: 2, y: 2 },
        { x: 9, y: 2 },
        { x: 9, y: 7 },
      ],
    },
    {
      kind: 'corridor',
      width: 2,
      points: [
        { x: 2, y: 2 },
        { x: 9, y: 2 },
      ],
    },
  ];
  for (const id of [
    'none',
    'technical',
    'servers',
    'panels',
    'ducts',
    'padded',
    'corporate',
    'retail',
    'residential',
    'heavy',
    'panoramic',
    'concrete',
    'weathered',
  ]) {
    assert.ok(wallLinings[id].name);
    for (const shape of shapes) {
      const e = { ...shape, id: 'sample', wallLining: id };
      assert.equal(
        parseProject(JSON.stringify({ ...newProject(), elements: [e] })).elements[0].wallLining,
        id,
      );
    }
  }
  for (const bad of ['missing', 'constructor', ['technical'], null])
    assert.equal(validWallLining('room', bad), false);
  assert.equal(validWallLining('vent', 'technical'), false);
});
test('Numeric filter distinguishes 5 m and 1.5 m with either decimal separator', () => {
  const match = (q, id) => variantSearch(q, (s) => s.toLowerCase().trim())(id, furniture[id].name);
  assert.ok(match('5 m', 'barricadeRail500'));
  assert.ok(!match('5 m', 'barricadeRail150'));
  assert.ok(match('grade 1.5', 'barricadeRail150'));
  assert.ok(match('1,5 m', 'barricadeRail150'));
  assert.ok(match('banco com ajoelhador 2,8', 'chapelPew'));
  assert.ok(match('loja modular 20 m', 'colonyShopWide'));
});
