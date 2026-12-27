// Shared by the selector, saved-project reader and SVG renderer.
export const wallLinings = {
  none: { name: 'Sem revestimento' },
  technical: { name: 'Tubulações e reforços', pitch: 1.2 },
  servers: { name: 'Servidores integrados', pitch: 0.9, depth: 0.6 },
  ducts: { name: 'Dutos integrados', pitch: 0.9 },
  panels: { name: 'Painéis de manutenção', pitch: 0.9 },
  padded: { name: 'Estofamento segmentado', pitch: 0.65 },
  corporate: { name: 'Corporativo', pitch: 1.8, rails: [0.23, 0.75] },
  retail: { name: 'Comercial', pitch: 1.25, rails: [0.4] },
  residential: { name: 'Residencial', pitch: 0.78, rails: [0.82] },
  heavy: { name: 'Industrial pesado', pitch: 0.55, rails: [0.2, 0.5, 0.8] },
  panoramic: { name: 'Panorâmico', pitch: 2.5, rails: [0.34, 0.66] },
  concrete: { name: 'Concreto modular', pitch: 1.45, rails: [] },
  weathered: { name: 'Deteriorado', pitch: 1.1, rails: [0.5] },
};

export const supportsWallLining = (kind) =>
  ['room', 'polygon', 'ellipse', 'corridor'].includes(kind);
export const validWallLining = (kind, id) =>
  supportsWallLining(kind) && typeof id === 'string' && Object.hasOwn(wallLinings, id);
