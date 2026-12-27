
import { body, line, rect, circle } from './plan-shapes.js';
export const fine = (d) => ({ ...line(d), strokeWidth: 0.45 });
export const heavy = (d) => ({ ...body(d), strokeWidth: 1.3 });
export { place } from './plan-shapes.js';
export const ribs = (x, y, w, h, n) =>
  Array.from({ length: n }, (_, i) => line('M' + (x + (i * w) / (n - 1)) + ' ' + y + 'v' + h));
export const grille = (x, y, w, h) => [
  rect(x, y, w, h, 0.5),
  ...ribs(x + 1, y + 1, w - 2, h - 2, 6),
];
export const pipe = (d) => [
  { ...line(d), strokeWidth: 2.8 },
  { ...line(d), stroke: '#102c24', strokeWidth: 1.4 },
];
export const airlock = (x, y) => [
  rect(x, y, 12, 9, 1),
  rect(x + 2, y + 1, 8, 6),
  fine('M' + (x + 3) + ' ' + (y + 8) + 'h6'),
];
export const plate = (x, y, w, h) => [rect(x, y, w, h, 1), rect(x + 1, y + 1, w - 2, h - 2, 0.5)];
export const building = (name, w, h, category, shapes) => ({
  name,
  w,
  h,
  category,
  exterior: true,
  shapes: shapes.flat(Infinity),
});

export const canopy = (x, y, w, h = 8) => [
  ...plate(x, y, w, h),
  fine(`M${x + 3} ${y + 2}v${h - 4}M${x + w - 3} ${y + 2}v${h - 4}`),
];
export const residentialBuilding = (name, w, h, shapes) => building(name, w, h, 'settlement-living', shapes);
