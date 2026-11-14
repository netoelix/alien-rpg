import { useId, createElement } from 'react';
import { resinWall } from './hive-resin.js';

// Distribute growth along the perimeter rather than restarting the motif at each vertex.
function edgeGrowth(points, size, density) {
  const edges = [];
  let perimeter = 0,
    twiceArea = 0;
  for (let i = 0; i < points.length; i++) {
    const a = points[i],
      b = points[(i + 1) % points.length];
    const dx = b.x - a.x,
      dy = b.y - a.y,
      length = Math.hypot(dx, dy);
    twiceArea += a.x * b.y - b.x * a.y;
    if (!length) continue;
    edges.push({ a, dx, dy, length, start: perimeter });
    perimeter += length;
  }
  if (!twiceArea || !perimeter) return [];
  const count = Math.min(160, Math.max(3, Math.round(perimeter / (size * 1.7))));
  const spacing = perimeter / count;
  const depth = Math.min(size, (Math.abs(twiceArea) / perimeter) * 0.38);
  let edgeIndex = 0;
  return Array.from({ length: count }, (_, i) => {
    const distance = (i + 0.3 + 0.15 * Math.sin(i * 4.7)) * spacing;
    while (edgeIndex + 1 < edges.length && edges[edgeIndex + 1].start <= distance) edgeIndex++;
    const { a, dx, dy, length, start } = edges[edgeIndex];
    const t = (distance - start) / length;
    const x = a.x + t * dx,
      y = a.y + t * dy;
    const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
    const phase = (distance / perimeter) * 2 * Math.PI;
    const pocket = 0.5 + 0.28 * Math.cos(phase * 2 + 0.4) + 0.22 * Math.sin(phase * 3 + 1);
    if (pocket + density < 0.94) return null;
    return (
      'translate(' +
      x +
      ' ' +
      y +
      ') rotate(' +
      angle +
      ') scale(' +
      Math.min(size * 2, spacing * 2) * (0.78 + 0.2 * Math.cos(i * 2.3)) +
      ' ' +
      Math.sign(twiceArea) *
        depth *
        (0.3 + 3.2 * density * pocket) *
        (0.8 + 0.24 * Math.sin(i * 1.7)) +
      ')'
    );
  });
}

export function HiveFloor({ element, ink, floor }) {
  const id = 'hive-floor-' + useId().replaceAll(':', '');
  const {
    points,
    floorFinish: { size, opacity, density = 0.55 },
  } = element;
  if (!opacity || points.length < 3) return null;
  const outline = points.map((p) => p.x + ',' + p.y).join(' ');
  return (
    <g pointerEvents="none" opacity={opacity} data-floor-finish="hive">
      <defs>
        <clipPath id={id}>
          <polygon points={outline} />
        </clipPath>
        <g id={id + '-root'} fill="none" stroke={ink} strokeLinejoin="round" strokeLinecap="round">
          <g transform="translate(-.5 0) scale(.01)">
            {resinWall.map(({ tag, ...props }, i) =>
              createElement(tag, {
                ...props,
                key: i,
                fill: props.fill === 'inherit' ? floor : props.fill,
              }),
            )}
          </g>
        </g>
      </defs>
      <g clipPath={'url(#' + id + ')'}>
        {edgeGrowth(points, size, density).map(
          (transform, i) =>
            transform && <use key={i} href={'#' + id + '-root'} transform={transform} />,
        )}
      </g>
    </g>
  );
}

