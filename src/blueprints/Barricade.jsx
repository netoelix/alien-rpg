import { barricades } from './barricades.js';

// Coordinates in centimetres keep seams and fittings consistent across sizes.
function Manufactured({ length, height, panel }) {
  const count = Math.ceil(length / 110);
  const pitch = (length - 20) / count;
  return (
    <g transform={`translate(0 ${height / 2})`}>
      {Array.from({ length: count }, (_, i) => (
        <g key={i} transform={`translate(${10 + i * pitch} 0)`}>
          {panel ? (
            <>
              <rect x="0" y="-17" width={pitch} height="34" rx="4" />
              <path d={`M6 -6L11 -11H${pitch - 11}L${pitch - 6} -6V6L${pitch - 11} 11H11L6 6Z`} />
              {[-1, 1].map((s) => (
                <path
                  key={s}
                  transform={`translate(${pitch / 2} 0) scale(${s} 1)`}
                  d="M6 -7L13 0L6 7M17 -7L24 0L17 7"
                  fill="none"
                />
              ))}
            </>
          ) : (
            <>
              <rect y="-13" width={pitch} height="26" />
              <path d={`M0 -8H${pitch}M0 8H${pitch}`} />
              {Array.from({ length: 5 }, (_, j) => (
                <path
                  key={j}
                  d={`M${(j * pitch) / 5} -8l${pitch / 10} 16 ${pitch / 10} -16`}
                  fill="none"
                />
              ))}
            </>
          )}
        </g>
      ))}
      {Array.from({ length: count + 1 }, (_, i) => (
        <g key={i} transform={`translate(${10 + i * pitch} 0)`}>
          <rect x="-8" y={2 - height / 2} width="16" height={height - 4} rx="4" />
          <rect x="-5" y="-12" width="10" height="24" rx="2" />
          <path d="M-3 -18H3M-3 18H3" />
        </g>
      ))}
    </g>
  );
}

function LooseItem({ kind }) {
  switch (kind) {
    case 'sofa':
      return (
        <>
          <rect width="130" height="73" rx="9" />
          <rect x="4" y="4" width="122" height="17" rx="6" />
          {[14, 65].map((x) => (
            <rect key={x} x={x} y="23" width="51" height="46" rx="7" />
          ))}
          <path d="M4 25H10V61H4M126 25H120V61H126" fill="none" />
        </>
      );
    case 'drawer':
      return (
        <>
          <rect width="58" height="80" rx="3" />
          {[4, 28, 52].map((y) => (
            <g key={y}>
              <rect x="4" y={y} width="50" height="23" rx="2" />
              <path d={`M21 ${y + 8}v5h16v-5`} fill="none" />
            </g>
          ))}
        </>
      );
    case 'chair':
      return (
        <>
          <rect width="45" height="46" rx="8" />
          <rect y="33" width="45" height="12" rx="4" />
          <path d="M6 6V27M39 6V27" />
        </>
      );
    case 'drum':
      return (
        <>
          <circle r="29" />
          <circle r="24" />
          <circle cx="12" cy="-9" r="5" />
          <circle cx="-13" cy="10" r="3" />
        </>
      );
    case 'case':
      return (
        <>
          <rect width="87" height="56" rx="6" />
          <path d="M14 1V55M21 1V55M66 1V55M73 1V55M31 19H56V37H31Z" />
          <path d="M36 25H51M36 31H45" />
        </>
      );
    case 'crate':
      return (
        <>
          <rect width="69" height="69" rx="3" />
          <rect x="6" y="6" width="57" height="57" />
          <path d="M6 6L63 63M6 63L63 6" />
        </>
      );
  }
}

const furniture = {
  150: [
    ['sofa', 4, 27, -8],
    ['chair', 107, 42, 22],
  ],
  200: [
    ['drawer', 3, 22, -9],
    ['sofa', 69, 12, 8],
    ['chair', 72, 48, 32],
  ],
  400: [
    ['sofa', 4, 29, -10],
    ['drawer', 154, 9, 14],
    ['chair', 218, 12, 24],
    ['sofa', 265, 18, 7],
    ['chair', 220, 52, -11],
  ],
  500: [
    ['drawer', 18, 5, 11],
    ['sofa', 73, 25, -7],
    ['chair', 180, 50, 18],
    ['drawer', 218, 24, -12],
    ['sofa', 294, 12, 9],
    ['drawer', 428, 28, -7],
    ['chair', 386, 46, 29],
  ],
};
const cargo = {
  150: [
    ['crate', 4, 24, -12],
    ['case', 63, 12, 12],
    ['drum', 117, 78],
  ],
  200: [
    ['case', 4, 34, -13],
    ['crate', 92, 6, 11],
    ['drum', 169, 64],
    ['drum', 84, 79],
  ],
  400: [
    ['crate', 15, 7, 10],
    ['case', 87, 33, -14],
    ['drum', 190, 37],
    ['case', 231, 20, 12],
    ['crate', 318, 26, -10],
    ['case', 153, 52, -4],
    ['drum', 300, 79],
  ],
  500: [
    ['drum', 31, 39],
    ['case', 64, 13, 14],
    ['crate', 137, 31, -12],
    ['case', 222, 12, 10],
    ['drum', 329, 49],
    ['crate', 368, 10, 13],
    ['case', 405, 43, -6],
    ['drum', 236, 78],
    ['case', 39, 52, -4],
    ['drum', 381, 78],
  ],
};

export function Barricade({ type, w, h }) {
  const spec = barricades[type],
    length = spec.w * 100,
    height = spec.h * 100;
  const items =
    spec.style === 'Furniture'
      ? furniture[length]
      : spec.style === 'Freight'
        ? cargo[length]
        : null;
  return (
    <g
      transform={`scale(${w / length} ${h / height})`}
      strokeWidth="2.4"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {items ? (
        items.map(([kind, x, y, angle = 0], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${angle})`}>
            <LooseItem kind={kind} />
          </g>
        ))
      ) : (
        <Manufactured length={length} height={height} panel={spec.style === 'Panel'} />
      )}
    </g>
  );
}
