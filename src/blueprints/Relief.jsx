import { reliefGeometry } from './relief.js';
import { cutReliefLines } from './mine-cutouts.js';
const coords = (points) => points.map((p) => p.x + ',' + p.y).join(' ');
export function Relief({ element, cutouts = [] }) {
  const g = reliefGeometry(element);
  return (
    <g data-relief={element.traceType} fill="none" strokeLinejoin="round" strokeLinecap="butt">
      {cutReliefLines(g.banks, cutouts).map((bank, i) => (
        <polyline key={i} points={coords(bank)} strokeWidth=".09" />
      ))}
      {cutReliefLines(g.fractures, cutouts).map((points, i) => (
        <polyline key={i} points={coords(points)} strokeWidth=".045" strokeOpacity=".8" />
      ))}
      {element.traceType === 'cliff' &&
        cutReliefLines([g.fractures.map((p) => p.at(-1))], cutouts).map((points, i) => (
          <polyline key={i} points={coords(points)} strokeWidth=".035" strokeOpacity=".45" />
        ))}
      <polyline
        points={coords(g.center)}
        stroke="transparent"
        strokeWidth={Math.max(0.6, element.width)}
        pointerEvents="stroke"
      />
    </g>
  );
}

