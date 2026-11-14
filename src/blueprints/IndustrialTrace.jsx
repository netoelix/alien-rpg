import { traceGeometry } from './trace-geometry.js';
const coords = (p) => p.map((v) => `${v.x},${v.y}`).join(' ');
export function IndustrialTrace({ element, floor, fences = [] }) {
  const defaults = { belt: 0.3, rollerBelt: 0.25, coveredBelt: 1 };
  const g = traceGeometry({
    ...element,
    repeatSpacing: element.repeatSpacing || defaults[element.traceType],
  });
  // The drawing preview starts with one point, before any segment exists.
  if (g.center.length < 2) return null;
  if (element.traceType === 'fence')
    return (
      <g fill="none" strokeWidth=".05">
        {fences
          .filter((e) => e.sourceId === element.id && !e.gateId)
          .map((e, i) => {
            const dx = e.b.x - e.a.x,
              dy = e.b.y - e.a.y,
              length = Math.hypot(dx, dy),
              nx = (-dy / length) * element.width * 0.3,
              ny = (dx / length) * element.width * 0.3;
            const count = Math.min(
              300,
              Math.max(1, Math.ceil(length / (element.repeatSpacing || 0.96))),
            );
            return (
              <g key={i}>
                <path
                  d={`M${e.a.x + nx} ${e.a.y + ny}L${e.b.x + nx} ${e.b.y + ny}M${e.a.x - nx} ${e.a.y - ny}L${e.b.x - nx} ${e.b.y - ny}`}
                />
                {Array.from({ length: count + 1 }, (_, j) => (
                  <rect
                    key={j}
                    x={-0.08}
                    y={-element.width / 2}
                    width=".16"
                    height={element.width}
                    transform={`translate(${e.a.x + (dx * j) / count} ${e.a.y + (dy * j) / count}) rotate(${(Math.atan2(dy, dx) * 180) / Math.PI})`}
                    fill={floor}
                  />
                ))}
              </g>
            );
          })}
      </g>
    );
  return (
    <g fill="none" strokeWidth=".035" strokeLinejoin="round" strokeLinecap="butt">
      <polyline points={coords(g.center)} strokeWidth={element.width + 0.035} />
      <polyline points={coords(g.center)} stroke={floor} strokeWidth={element.width} />
      {[-1, 1].map((side) => (
        <polyline
          key={side}
          points={coords(
            g.center.map((p, i) => ({
              x: p.x + (g.left[i].x - p.x) * side * 0.8,
              y: p.y + (g.left[i].y - p.y) * side * 0.8,
            })),
          )}
        />
      ))}
      {g.marks.map((m, i) => {
        const x = (m.a.x + m.b.x) / 2,
          y = (m.a.y + m.b.y) / 2;
        const angle = (Math.atan2(m.b.y - m.a.y, m.b.x - m.a.x) * 180) / Math.PI;
        const w = element.width;
        const pitch = element.repeatSpacing || defaults[element.traceType];
        if (element.traceType === 'rollerBelt')
          return (
            <g key={i} transform={`translate(${x} ${y}) rotate(${angle})`}>
              <rect
                x={-w * 0.39}
                y={-Math.min(0.17, pitch * 0.68) / 2}
                width={w * 0.78}
                height={Math.min(0.17, pitch * 0.68)}
                rx=".065"
                fill={floor}
              />
              <path d={`M${-w / 3} -.035H${w / 3}`} />
            </g>
          );
        if (element.traceType === 'coveredBelt') {
          const depth = Math.min(0.83, pitch * 0.83);
          return (
            <g key={i} transform={`translate(${x} ${y}) rotate(${angle})`}>
              <rect
                x={-w * 0.317}
                y={-depth / 2}
                width={w * 0.634}
                height={depth}
                rx=".04"
                fill={floor}
              />
              <rect
                x={-w * 0.117}
                y={-depth * 0.33}
                width={w * 0.234}
                height={depth * 0.108}
                rx=".025"
              />
              <path d={`M${-w * 0.233} ${depth * 0.33}H${w * 0.233}`} />
            </g>
          );
        }
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${angle})`}>
            <path d={`M${-w * 0.358} 0H${w * 0.358}`} />
          </g>
        );
      })}
    </g>
  );
}

