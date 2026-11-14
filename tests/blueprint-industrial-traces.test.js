import test from 'node:test';
import assert from 'node:assert/strict';
import { fenceGeometry } from '../src/blueprints/fence-geometry.js';
import { newProject, parseProject } from '../src/blueprints/model.js';
import { buildFoundryPackage } from '../src/blueprints/foundry/package.js';
import { prepareFoundryImport } from '../src/blueprints/foundry/importer.js';
import { pathPreset } from '../src/blueprints/path-tools.js';
const fence = {
  id: 'f',
  kind: 'trace',
  traceType: 'fence',
  width: 0.25,
  points: [
    { x: 2, y: 10 },
    { x: 22, y: 10 },
  ],
  repeatSpacing: 2,
};
const gate = {
  id: 'g',
  kind: 'asset',
  asset: 'colonyCorralGate',
  x: 8,
  y: 9.875,
  w: 4,
  h: 0.25,
  rotation: 0,
};
test('aligned corral gate becomes one transparent door without a wall behind it', () => {
  const p = parseProject(JSON.stringify({ ...newProject(), elements: [fence, gate] }));
  const b = buildFoundryPackage(p);
  const barriers = b.scenes[0].geometry.barriers;
  assert.equal(barriers.length, 3);
  assert.equal(barriers.filter((b) => b.kind === 'door').length, 1);
  assert.ok(
    barriers.every(
      (b) => b.blocks.movement && !b.blocks.sight && !b.blocks.light && !b.blocks.sound,
    ),
  );
  const plan = prepareFoundryImport(b, new Map(b.scenes.map((s) => [s.key, `maps/${s.key}.png`])));
  assert.equal(plan[0].walls.filter((w) => w.door === 1).length, 1);
  assert.ok(plan[0].walls.every((w) => w.move === 20 && w.sight === 0));
  assert.equal(b.accesses.length, 0);
});
test('perpendicular, hidden or out-of-range gates do not cut fences', () => {
  for (const g of [
    { ...gate, rotation: 90 },
    { ...gate, hidden: true },
    { ...gate, y: 15 },
    { ...gate, x: 21 },
  ])
    assert.equal(fenceGeometry([fence, g]).filter((p) => p.gateId).length, 0);
  assert.equal(fenceGeometry([fence]).length, 1);
  const corner = { ...fence, points: [...fence.points, { x: 22, y: 20 }] };
  assert.equal(fenceGeometry([corner, gate]).filter((p) => p.gateId).length, 1);
});
test('new trace presets and repetition spacing survive saving; belts add no Foundry barriers', () => {
  for (const type of ['fence', 'belt', 'rollerBelt', 'coveredBelt']) {
    const preset = pathPreset(type);
    const e = { ...fence, traceType: type, width: preset.width, repeatSpacing: 1.5 };
    const p = parseProject(JSON.stringify({ ...newProject(), elements: [e] }));
    assert.equal(p.elements[0].repeatSpacing, 1.5);
    if (type !== 'fence')
      assert.equal(buildFoundryPackage(p).scenes[0].geometry.barriers.length, 0);
  }
});

test('industrial drawing previews render from the first click through completed bends', async () => {
  const { createServer } = await import('vite');
  const { createElement } = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const server = await createServer({
    server: { middlewareMode: true, hmr: false },
    optimizeDeps: { noDiscovery: true, include: [] },
  });
  try {
    const { Trace } = await server.ssrLoadModule('/src/blueprints/Trace.jsx');
    for (const traceType of ['fence', 'belt', 'rollerBelt', 'coveredBelt']) {
      for (const points of [
        [],
        [{ x: 2, y: 2 }],
        [
          { x: 2, y: 2 },
          { x: 2, y: 2 },
        ],
        [
          { x: 2, y: 2 },
          { x: 8, y: 2 },
        ],
        [
          { x: 2, y: 2 },
          { x: 8, y: 2 },
          { x: 8, y: 8 },
        ],
      ]) {
        const svg = renderToStaticMarkup(
          createElement(Trace, {
            element: { id: 'preview', kind: 'trace', traceType, width: 1.2, rounded: true, points },
          }),
        );
        assert.doesNotMatch(svg, /NaN|Infinity|undefined/);
        if (points.length > 1 && points[0].x !== points[1].x) assert.ok(svg.length > 0);
      }
    }
  } finally {
    await server.close();
  }
});

