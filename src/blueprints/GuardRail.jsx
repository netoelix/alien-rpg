import { samples } from './path-samples.js';
import { coords } from './plan-shapes.js';

// Decorative only. Fences have separate movement and gate rules.
export function GuardRail({ element, points, floor = '#102c24' }) {
  const posts = samples(points, element.repeatSpacing || 1);
  if (!posts.length) return null;
  const w = element.width;
  const path = coords(points);
  const ends = [points[0], points.at(-1)];
  return (
    <g data-guard-rail="true" strokeLinejoin="round" fill="none">
      <polyline points={path} strokeWidth={w * 0.58} />
      <polyline points={path} strokeWidth={w * 0.32} stroke={floor} />
      {posts.map(({ x, y, angle }, i) => (
        <rect
          key={i}
          transform={`translate(${x} ${y}) rotate(${angle})`}
          x={-w * 0.21}
          y={-w * 0.45}
          width={w * 0.42}
          height={w * 0.9}
          rx={w * 0.05}
          fill={floor}
          strokeWidth={w * 0.09}
        />
      ))}
      {ends.map(({ x, y }, i) => (
        <circle key={i} cx={x} cy={y} r={w * 0.33} fill={floor} strokeWidth={w * 0.1} />
      ))}
      <polyline
        points={path}
        stroke="transparent"
        strokeWidth={Math.max(0.55, w)}
        pointerEvents="stroke"
      />
    </g>
  );
}
