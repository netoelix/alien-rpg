import { useId } from 'react';
import { Shape } from './FloorShape.jsx';
export function FloorFinish({ element, ink = 'currentColor' }) {
  const id = 'floor-finish-' + useId().replaceAll(':', '');
  const finish = element.floorFinish;
  if (!finish || finish.type === 'plain' || !finish.opacity) return null;
  const size = finish.size;
  return (
    <g pointerEvents="none" opacity={finish.opacity} data-floor-finish={finish.type}>
      <defs>
        <pattern
          id={id}
          width={['dance', 'alternatingGrate'].includes(finish.type) ? size * 2 : size}
          height={['plates', 'dance', 'alternatingGrate'].includes(finish.type) ? size * 2 : size}
          patternUnits="userSpaceOnUse"
        >
          <g fill="none" stroke={ink} strokeWidth={Math.min(0.025, size * 0.04)}>
            {finish.type === 'dance' && (
              <g transform={`scale(${size})`} stroke="none" fill={ink}>
                <rect x=".018" y=".018" width=".964" height=".964" opacity=".48" />
                <rect x="1.018" y="1.018" width=".964" height=".964" opacity=".48" />
                <rect x="1.018" y=".018" width=".964" height=".964" opacity=".12" />
                <rect x=".018" y="1.018" width=".964" height=".964" opacity=".12" />
              </g>
            )}
            {finish.type === 'tread' && (
              <path
                d={`M${size * 0.15} ${size * 0.35}l${size * 0.2} -${size * 0.2}M${size * 0.65} ${size * 0.85}l${size * 0.2} -${size * 0.2}`}
              />
            )}
            {finish.type === 'service' && (
              <>
                <rect
                  x={size * 0.12}
                  y={size * 0.12}
                  width={size * 0.76}
                  height={size * 0.76}
                  rx={size * 0.04}
                />
                <path
                  d={`M${size * 0.38} ${size * 0.25}h${size * 0.24}M${size * 0.38} ${size * 0.75}h${size * 0.24}`}
                />
              </>
            )}
            {finish.type === 'tiles' && <path d={`M${size} 0H0V${size}`} />}
            {finish.type === 'plates' && (
              <>
                <path d={`M${size} 0H0V${size * 2}M0 ${size * 2}H${size}`} />
                <path
                  d={`M${size * 0.1} ${size * 0.1}h${size * 0.12}M${size * 0.78} ${size * 0.1}h${size * 0.12}M${size * 0.1} ${size * 1.9}h${size * 0.12}M${size * 0.78} ${size * 1.9}h${size * 0.12}`}
                />
              </>
            )}
            {finish.type === 'alternatingGrate' && (
              <g transform={`scale(${size})`} strokeWidth=".018">
                {[
                  [0, 0],
                  [1, 0],
                  [0, 1],
                  [1, 1],
                ].map(([x, y]) => (
                  <g
                    key={x + ',' + y}
                    transform={`translate(${x} ${y}) rotate(${((x + y) % 2) * 90} .5 .5)`}
                  >
                    <rect x=".025" y=".025" width=".95" height=".95" rx=".035" />
                    {[0.17, 0.3, 0.43, 0.56, 0.69, 0.82].map((y) => (
                      <rect key={y} x=".13" y={y} width=".74" height=".055" rx=".027" />
                    ))}
                    <path d="M.07 .07h.035M.895 .07h.035M.07 .93h.035M.895 .93h.035" />
                  </g>
                ))}
              </g>
            )}
            {finish.type === 'squareMesh' && (
              <g transform={`scale(${size})`} strokeWidth=".018">
                <path d="M0 1V0H1" strokeWidth=".04" />
                {[0.2, 0.4, 0.6, 0.8].map((t) => (
                  <path key={t} d={`M${t} 0V1M0 ${t}H1`} />
                ))}
              </g>
            )}
            {finish.type === 'grating' && (
              <>
                {[0, 0.25, 0.5, 0.75].map((t) => (
                  <path key={t} d={`M${size * t} 0V${size}`} />
                ))}
                <path d={`M0 0H${size}M0 ${size * 0.5}H${size}`} />
              </>
            )}
          </g>
        </pattern>
      </defs>
      <Shape element={element} seamOverlap paint={`url(#${id})`} />
    </g>
  );
}

