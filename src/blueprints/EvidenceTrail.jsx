import { coords } from './plan-shapes.js';
import React from 'react';

import { samples } from './path-samples.js';
import { alienPrint } from './trail-symbol.js';
export function EvidenceTrail({ element, points, ink }) {
  if (points.length < 2) return null;
  const w = element.width,
    alien = element.traceType === 'alienTrail',
    footprints = alien || element.traceType === 'bootTrail';
  const marks = samples(points, footprints ? element.repeatSpacing || (alien ? 0.9 : 0.65) : 0.19);
  if (!marks.length) return null;
  const line = coords(points);
  const color = footprints ? ink || 'currentColor' : '#ed655d';
  return (
    <g stroke="none" fill={color} data-trail={element.traceType}>
      <polyline
        points={line}
        fill="none"
        stroke="transparent"
        strokeWidth={Math.max(0.55, w)}
        pointerEvents="stroke"
      />
      {!footprints && (
        <>
          <g
            transform={`translate(${points[0].x} ${points[0].y}) rotate(${marks[0].angle}) scale(${w})`}
          >
            <path d="M-.46 -.08 Q-.55 -.31 -.28 -.34 C-.18 -.55 -.03 -.34 .14 -.46 Q.31 -.51 .36 -.29 L.56 -.18 Q.92 .05 .53 .19 C.29 .22 .36 .52 .05 .39 Q-.19 .59 -.27 .32 Q-.57 .31 -.46 -.08Z" />
            <circle cx="-.51" cy=".31" r=".054" />
            <ellipse cx=".26" cy=".51" rx=".085" ry=".037" />
            <circle cx="-.35" cy="-.47" r=".032" />
          </g>
          {[-2, -1, 0, 1, 2].map((k) => {
            const edge = (side) => marks.map(({ x, y, angle, t }, i) => {
              const rad = angle * Math.PI / 180;
              const jitter = Math.sin(i * 1.35 + k) + Math.cos(i * .43 - k);
              const center = k * (.145 - .086 * t) + .014 * jitter;
              const radius = (.11 - Math.abs(k) * .035) * (1 - t) * (1 + .26 * jitter);
              const d = w * (center + side * radius);
              return [x - d * Math.sin(rad), y + d * Math.cos(rad)].join(',');
            });
            const outline = [...edge(1), ...edge(-1).reverse()];
            return <polygon key={k} points={outline.join(' ')} opacity={.92 - .18 * Math.abs(k)} />;
          })}
        </>
      )}
      {marks.map(({ x, y, angle, t }, i) => {
        const side = i % 2 ? 1 : -1;
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${angle})`}>
            {alien ? (
              <path d={alienPrint} transform={`translate(0 ${side*w*.21}) rotate(${90+side*9}) scale(${w/55})`} />
            ) : footprints ? (
              <g transform={`scale(${w * 2} ${side * w * 2}) translate(0 .105) rotate(7)`}>
                <path d="M-.15 -.046 Q-.18 0 -.15 .046 H-.078 V-.046Z M-.052 -.04 L.08 -.066 Q.19 -.056 .14 .044 Q.115 .079 -.052 .044Z" />
                <path
                  d="M0 -.04 L.017 0 0 .04 M.065 -.05 L.082 0 .065 .05"
                  stroke="#102c24"
                  strokeWidth=".014"
                  fill="none"
                />
              </g>
            ) : (
              <g transform={`scale(1 ${w})`} opacity={1 - 0.52 * t}>
                {Math.sin(i * 17) > .62 && (
                  <circle cy={side * (0.32 + 0.13 * Math.cos(i))} r={0.045 - 0.03 * t} />
                )}
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
}

