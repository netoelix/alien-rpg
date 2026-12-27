// Plan views in catalog coordinates. Enclosed bodies occlude the floor; vents and seams are linework.
export const rect = (x, y, width, height, rx = 0) => ({ tag: 'rect', x, y, width, height, rx });
export const line = (d) => ({ tag: 'path', d, fill: 'none' });
export const body = (d) => ({ tag: 'path', d, fill: 'inherit' });
export const circle = (cx, cy, r) => ({ tag: 'circle', cx, cy, r });

export const coords = (points) => points.map((p) => p.x + ',' + p.y).join(' ');
export const place = (shapes, transform) =>
  shapes.map((s) => ({ ...s, transform: transform + ' ' + (s.transform || '') }));

// Some collections author their shapes in metres with optional solid fills.
export const filledRect = (x, y, width, height, rx = 0, fill) => ({
  ...rect(x, y, width, height, rx), ...(fill ? { fill } : {}),
});
export const filledCircle = (cx, cy, r, fill) => ({
  ...circle(cx, cy, r), ...(fill ? { fill } : {}),
});
export const path = (d, fill = 'none') => ({ tag: 'path', d, fill });
