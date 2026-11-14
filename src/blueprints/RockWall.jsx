// Rock texture stays inside the wall band. Collision/export uses the editable boundary.
export function RockWall({ run, partition, floor }) {
  const points = run.closed ? [...run.points, run.points[0]] : run.points;
  const radius = partition ? 0.28 : 0.56;
  let d = '';
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1],
      [bx, by] = points[i];
    const length = Math.hypot(bx - ax, by - ay);
    if (length < 0.01) continue;
    const nx = -(by - ay) / length,
      ny = (bx - ax) / length;
    const count = Math.min(160, Math.max(1, Math.ceil(length / 0.8)));
    for (let j = 0; j < count; j++) {
      const t = (j + 0.5) / count,
        x = ax + (bx - ax) * t,
        y = ay + (by - ay) * t;
      const reach = radius * (0.65 + (j % 3) * 0.1),
        bend = 0.12 * (j % 2 ? 1 : -1);
      d += `M${x - nx * reach},${y - ny * reach}L${x + ((bx - ax) / length) * bend},${y + ((by - ay) / length) * bend}L${x + nx * reach},${y + ny * reach}`;
    }
  }
  return (
    <>
      <path d={run.d} stroke={floor} strokeWidth={partition ? 0.5 : 1} />
      <path d={d} strokeWidth=".045" strokeOpacity=".8" />
      <path d={run.d} strokeWidth=".035" strokeOpacity=".5" />
    </>
  );
}

