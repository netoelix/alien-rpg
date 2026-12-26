import { assetCategories } from './asset-categories.js';
export const projectModes = [
  ['construction', 'Construção'],
  ['colony', 'Colônia'],
  ['ship', 'Naves e estações'],
];
const externalCategories = new Set([
  'horror','investigation','damage','abandoned','survivors','barricades',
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
const shipCategories = new Set(['horror','investigation','damage','abandoned','survivors','barricades','ship-interior','command','quarters','medical','engineering','cargo','access',
  'galley','sanitary','fitness','security','detention','laboratory','workshop','floor-technical','levels','floor-signage']);
const shipAssets = new Set(assetCategories.filter(c=>shipCategories.has(c.id)).flatMap(c=>c.items));
const sharedAgriculture = new Set(assetCategories.find(c=>c.id==='agriculture').items);
export const assetInMode = (project, id) =>
  isShip(project) ? (shipAssets.has(id) || ['freightLift','utilityRover','heavyForklift'].includes(id)) : id.startsWith('ship') ? false : isColony(project) ? externalAssets.has(id) : !id.startsWith('colony') || sharedAgriculture.has(id);
export const toolInMode = (project, tool) =>
  !isColony(project) || !['door', 'wall', 'vent', 'module'].includes(tool);
export const pathInMode = (project, id) =>
  !isColony(project) || !['corridor', 'vent'].includes(id);
export function normalizeProjectMode(mode) {
  if (mode === undefined) return 'construction';
  if (!projectModes.some(([id]) => id === mode)) throw new Error('Modo de projeto desconhecido.');
  return mode;
}
