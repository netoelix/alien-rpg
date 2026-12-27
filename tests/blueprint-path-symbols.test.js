import assert from 'node:assert/strict';
import test from 'node:test';
import { newProject, parseProject } from '../src/blueprints/model.js';
import { pathPreset } from '../src/blueprints/path-tools.js';
import { samples } from '../src/blueprints/path-samples.js';
import { buildFoundryPackage } from '../src/blueprints/foundry/package.js';

const points = [
  { x: 2, y: 2 },
  { x: 4, y: 2 },
  { x: 4, y: 6 },
];
test('Stride follows corners without restarting or generating invalid marks', () => {
  assert.deepEqual(samples([], 1), []);
  assert.deepEqual(samples([points[0], points[0]], 1), []);
  const trail = samples(points, 1);
  assert.equal(trail.length, 6);
  assert.equal(trail[1].angle, 0);
  assert.equal(trail[2].angle, 90);
  assert.equal(trail[2].y, 2.5);
  assert.equal(
    samples(
      [
        { x: 0, y: 0 },
        { x: 5000, y: 0 },
      ],
      0.25,
    ).length,
    600,
  );
});
for (const type of ['alienTrail', 'guardRail']) {
  test(type + ' preserves spacing across modes without creating physical barriers', () => {
    const preset = pathPreset(type);
    for (const mode of ['colony', 'ship', 'construction']) {
      const element = {
        kind: preset.tool,
        id: 'sample',
        points,
        width: preset.width,
        ...preset.style,
        repeatSpacing: 0.85,
      };
      const p = parseProject(JSON.stringify({ ...newProject(), mode, elements: [element] }));
      assert.equal(p.elements[0].repeatSpacing, 0.85);
      assert.equal(p.elements[0].traceType, type);
      assert.equal(buildFoundryPackage(p).scenes[0].geometry.barriers.length, 0);
    }
  });
}
