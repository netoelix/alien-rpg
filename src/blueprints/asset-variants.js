import { barricades } from './barricades.js';
import { furniture } from './furniture.js';

const families = new Map();
for (const [id, item] of Object.entries(barricades)) {
  const name = item.name.slice(0, item.name.lastIndexOf(' · '));
  families.set(id, name);
}
for (const id of ['chapelPew', 'chapelShortPew']) families.set(id, 'Banco com ajoelhador');
for (const id of ['colonyShopUnit', 'colonyShopWide']) families.set(id, 'Loja modular');

export const sizeLabel = (id) => furniture[id].w.toLocaleString('pt-BR') + ' m';
export function variantSearch(query, normalize) {
  const term = normalize(query);
  const measure = term.match(/(?:^|\s)(\d+(?:[.,]\d+)?)\s*m?$/);
  const width = measure && Number(measure[1].replace(',', '.'));
  const text = measure ? term.slice(0, measure.index).trim() : term;
  return (id, name) => {
    const family = families.get(id);
    if (!family) return normalize(name).includes(term);
    if (measure && furniture[id].w !== width) return false;
    return normalize(name).includes(text) || normalize(family).includes(text);
  };
}

// Only combine visible entries. Neither search nor mode filters can be bypassed.
export function groupVariants(ids) {
  const result = [],
    groups = new Map();
  for (const id of ids) {
    const name = families.get(id);
    if (!name) {
      result.push({ ids: [id] });
      continue;
    }
    if (!groups.has(name)) {
      const group = { name, ids: [] };
      groups.set(name, group);
      result.push(group);
    }
    groups.get(name).ids.push(id);
  }
  for (const { ids } of groups.values()) ids.sort((a, b) => furniture[a].w - furniture[b].w);
  return result;
}
