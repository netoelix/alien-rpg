import { assetCategories } from './asset-categories.js';
export const projectModes = [
  ['construction', 'Construção'],
  ['colony', 'Colônia'],
  ['ship', 'Naves e estações'],
];
const externalCategories = new Set([
  'mining-production',
  'settlement',
  'settlement-living',
  'settlement-care',
  'settlement-services',
  'agriculture',
  'exterior',
  'garden',
  'market',
  'transit',
  'rail-vehicles',
  'industrial-vehicles',
  'road-vehicles',
  'floor-signage',
]);
const externalAssets = new Set(
  assetCategories.filter((c) => externalCategories.has(c.id)).flatMap((c) => c.items),
);
export const isColony = (project) => project.mode === 'colony';
export const isShip = (project) => project.mode === 'ship';
const shipCategories = new Set(['ship-interior','command','quarters','medical','engineering','cargo','access',
  'galley','sanitary','security','laboratory','workshop','floor-technical','levels','floor-signage']);
const shipAssets = new Set(assetCategories.filter(c=>shipCategories.has(c.id)).flatMap(c=>c.items));
const sharedAgriculture = new Set(assetCategories.find(c=>c.id==='agriculture').items);
export const assetInMode = (project, id) =>
  isShip(project) ? shipAssets.has(id) : id.startsWith('ship') ? false : isColony(project) ? externalAssets.has(id) : !id.startsWith('colony') || sharedAgriculture.has(id);
export const toolInMode = (project, tool) =>
  isShip(project) ? tool !== 'module' : !isColony(project) || !['door', 'wall', 'vent', 'module'].includes(tool);
export const pathInMode = (project, id) =>
  !isColony(project) || !['corridor', 'vent'].includes(id);
export function normalizeProjectMode(mode) {
  if (mode === undefined) return 'construction';
  if (!projectModes.some(([id]) => id === mode)) throw new Error('Modo de projeto desconhecido.');
  return mode;
}
