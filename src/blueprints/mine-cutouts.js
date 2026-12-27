import { interpolatePoint } from './segment-geometry.js';
import { rotatePoint } from './orientation.js';
// Only horizontal entrances cut relief. Shafts and decorative gates do not.
const apertures = {
  mineRockMouth: [0.3, 0.7, 0.25, 1],
  mineIndustrialPortal: [0.25, 0.75, 0.2, 1],
  mineRailPortal: [0.25, 0.75, 0.2, 1],
  mineIncline: [0.22, 0.78, 0.25, 1],
};
export function mineCutouts(elements) {
  return elements
    .filter((e) => e.kind === 'asset' && !e.hidden && apertures[e.asset])
    .map((e) => ({ element: e, bounds: apertures[e.asset] }));
}
function interval(a, b, { element: e, bounds: [x0, x1, y0, y1] }) {
  const p = rotatePoint(e, a.x, a.y, true),
    q = rotatePoint(e, b.x, b.y, true);
  let lo = 0,
    hi = 1;
  for (const [start, delta, min, max] of [
    [p.x, q.x - p.x, e.x + x0 * e.w, e.x + x1 * e.w],
    [p.y, q.y - p.y, e.y + y0 * e.h, e.y + y1 * e.h],
  ]) {
    if (Math.abs(delta) < 1e-10) {
      if (start < min || start > max) return null;
      continue;
    }
    const t0 = (min - start) / delta,
      t1 = (max - start) / delta;
    lo = Math.max(lo, Math.min(t0, t1));
    hi = Math.min(hi, Math.max(t0, t1));
    if (hi <= lo) return null;
  }
  return [lo, hi];
}
export function cutReliefLines(lines, cutouts) {
  if (!cutouts.length) return lines;
  const result = [];
  for (const points of lines)
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1],
        b = points[i];
      let spans = [[0, 1]];
      for (const cut of cutouts) {
        const hit = interval(a, b, cut);
        if (!hit) continue;
        const [lo, hi] = hit;
        spans = spans.flatMap(([s, t]) =>
          hi <= s || lo >= t
            ? [[s, t]]
            : [...(lo > s ? [[s, lo]] : []), ...(hi < t ? [[hi, t]] : [])],
        );
      }
      const at = (t) => interpolatePoint(a, b, t);
      for (const [s, t] of spans) if (t - s > 1e-8) result.push([at(s), at(t)]);
    }
  return result;
}
