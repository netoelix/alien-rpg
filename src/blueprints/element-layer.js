export const layerFor = (kind) =>
  ({
    floorRegion: 'structure',
    partition: 'structure',
    room: 'structure',
    polygon: 'structure',
    ellipse: 'structure',
    corridor: 'structure',
    door: 'doors',
    asset: 'equipment',
    trace: 'equipment',
    vent: 'vents',
    label: 'labels',
    dimension: 'labels',
  })[kind];

export function revealVentLayer(project) {
  if (!project.layers.some(l => l.id === 'vents' && !l.visible && !l.locked)) return project;
  return {
    ...project,
    layers: project.layers.map(l => l.id === 'vents' ? { ...l, visible: true } : l),
  };
}
