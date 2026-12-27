// Carry distance across segment boundaries so a bend never restarts the stride.
export function samples(points, pitch) {
  if (points.length < 2) return [];
  const lengths = points.slice(1).map((p, i) => Math.hypot(p.x - points[i].x, p.y - points[i].y));
  const total = lengths.reduce((sum, n) => sum + n, 0);
  if (!total) return [];
  const count = Math.max(1, Math.min(600, Math.round(total / pitch)));
  let i = 0,
    start = 0;
  return Array.from({ length: count }, (_, j) => {
    const t = (j + 0.5) / count,
      distance = t * total;
    while (i < lengths.length - 1 && distance > start + lengths[i]) start += lengths[i++];
    const a = points[i],
      b = points[i + 1],
      angle = Math.atan2(b.y - a.y, b.x - a.x);
    return {
      t,
      x: a.x + Math.cos(angle) * (distance - start),
      y: a.y + Math.sin(angle) * (distance - start),
      angle: (angle * 180) / Math.PI,
    };
  });
}
