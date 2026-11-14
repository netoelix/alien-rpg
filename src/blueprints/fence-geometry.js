import { traceGeometry } from './trace-geometry.js';
export function fenceGeometry(elements) {
  const edges = [];
  for (const e of elements.filter(
    (e) => e.kind === 'trace' && e.traceType === 'fence' && !e.hidden,
  )) {
    const p = traceGeometry(e).center;
    for (let i = 1; i < p.length; i++)
      if (Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y) > 1e-8)
        edges.push({ a: p[i - 1], b: p[i], sourceId: e.id, gates: [] });
  }
  // A gate belongs to the closest parallel segment, never a perpendicular corner.
  for (const gate of elements.filter(
    (e) => e.kind === 'asset' && e.asset === 'colonyCorralGate' && !e.hidden,
  )) {
    const x = gate.x + gate.w / 2,
      y = gate.y + gate.h / 2,
      angle = ((gate.rotation || 0) * Math.PI) / 180;
    let best = null;
    for (const edge of edges) {
      const dx = edge.b.x - edge.a.x,
        dy = edge.b.y - edge.a.y,
        length = Math.hypot(dx, dy);
      if (Math.abs((dx * Math.cos(angle) + dy * Math.sin(angle)) / length) < 0.995) continue;
      const t = ((x - edge.a.x) * dx + (y - edge.a.y) * dy) / (length * length);
      const distance = Math.abs(dx * (y - edge.a.y) - dy * (x - edge.a.x)) / length;
      const half = (gate.w * 0.45) / length;
      if (distance > gate.h / 2 + 0.15 || t - half < 0 || t + half > 1) continue;
      if (!best || distance < best.distance)
        best = { edge, distance, start: t - half, end: t + half, gate };
    }
    if (best && !best.edge.gates.some((g) => g.start < best.end && g.end > best.start))
      best.edge.gates.push(best);
  }
  return edges.flatMap((edge) => {
    const at = (t) => ({
      x: edge.a.x + (edge.b.x - edge.a.x) * t,
      y: edge.a.y + (edge.b.y - edge.a.y) * t,
    });
    const spans = [];
    let start = 0;
    for (const g of edge.gates.sort((a, b) => a.start - b.start)) {
      if (g.start > start) spans.push({ a: at(start), b: at(g.start), sourceId: edge.sourceId });
      spans.push({ a: at(g.start), b: at(g.end), sourceId: edge.sourceId, gateId: g.gate.id });
      start = g.end;
    }
    if (start < 1) spans.push({ a: at(start), b: at(1), sourceId: edge.sourceId });
    return spans;
  });
}
export function fenceBarriers(elements, scale) {
  return fenceGeometry(elements).map((e) => ({
    coordinates: [e.a.x, e.a.y, e.b.x, e.b.y].map((v) => v * scale),
    kind: e.gateId ? 'door' : 'wall',
    sourceId: e.gateId || e.sourceId,
    style: e.gateId ? 'corralGate' : 'fence',
    blocks: { movement: true, sight: false, light: false, sound: false },
    ...(e.gateId ? { state: 'closed' } : {}),
  }));
}

