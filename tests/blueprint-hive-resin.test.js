import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
test('resin membranes retain compound cutouts instead of filling their holes', async () => {
  const server = await createServer({
    server: { middlewareMode: true, hmr: false },
    optimizeDeps: { noDiscovery: true, include: [] },
  });
  try {
    const { ColonyFurniture } = await server.ssrLoadModule('/src/blueprints/ColonyFurniture.jsx');
    const { resinWall } = await server.ssrLoadModule('/src/blueprints/hive-resin.js');
    const svg = renderToStaticMarkup(createElement(ColonyFurniture, { type: 'wallResinWeb' }));
    assert.ok(svg.includes('d="' + resinWall[0].d + '"'));
    assert.ok(svg.includes('fill-rule="evenodd"'));
  } finally {
    await server.close();
  }
});

