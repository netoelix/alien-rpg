const families = [
  ['Panel', 'industrial · painéis', 0.6],
  ['Rail', 'industrial · grade', 0.55],
  ['Furniture', 'improvisada · móveis', 1.15],
  ['Freight', 'improvisada · carga e sucata', 1.1],
];

export const barricades = Object.fromEntries(
  families.flatMap(([style, label, h]) =>
    [1.5, 2, 4, 5].map((w) => [
      'barricade' + style + w * 100,
      { style, w, h, name: 'Barricada ' + label + ' · ' + String(w).replace('.', ',') + ' m' },
    ]),
  ),
);
