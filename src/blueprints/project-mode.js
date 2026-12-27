export { assetInMode } from './asset-access.js';
export const projectModes = [
  ['construction', 'Construção'],
  ['colony', 'Colônia'],
  ['ship', 'Naves e estações'],
];
export const isColony = (project) => project.mode === 'colony';
export const isShip = (project) => project.mode === 'ship';
export const toolInMode = (project, tool) =>
  !isColony(project) || !['door', 'wall', 'vent', 'module'].includes(tool);
export const pathInMode = (project, id) =>
  !isColony(project) || !['corridor', 'vent'].includes(id);
export function normalizeProjectMode(mode) {
  if (mode === undefined) return 'construction';
  if (!projectModes.some(([id]) => id === mode)) throw new Error('Modo de projeto desconhecido.');
  return mode;
}
