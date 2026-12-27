import test from 'node:test';
import assert from 'node:assert/strict';
import { latestFrame, panView } from '../src/blueprints/viewport-frame.js';

test('only the newest pointer sample runs per frame and release discards pending work', () => {
  const queue = new Map();
  let id = 0;
  const frame = latestFrame({
    requestAnimationFrame(fn) {
      queue.set(id, fn);
      return id++;
    },
    cancelAnimationFrame(key) {
      queue.delete(key);
    },
  });
  const results = [];
  for (let x = 0; x < 100; x++) frame.push(() => results.push(x));
  assert.equal(queue.size, 1);
  queue.get(0)();
  queue.clear();
  frame.push(() => results.push(100));
  frame.cancel();
  assert.equal(queue.size, 0);
  assert.deepEqual(results, [99]);
  frame.push(() => results.push(101));
  queue.get(2)();
  assert.deepEqual(results, [99, 101]);
});

test('pan release uses the final pixel position relative to the initial view without accumulating drift', () => {
  const view = { x: 5, y: -2, zoom: 4 };
  const pan = { view, clientX: 80, clientY: 30, scaleX: 20, scaleY: 20 };
  panView(pan, { clientX: 110, clientY: 30 });
  assert.deepEqual(panView(pan, { clientX: 120, clientY: 10 }), { x: 3, y: -1, zoom: 4 });
  assert.deepEqual(panView(pan, pan), view);
});
